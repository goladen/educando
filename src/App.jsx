import { useState, useEffect, lazy, Suspense } from 'react';
import { auth, db } from './firebase';
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, collection, query, where, getDocs, increment } from "firebase/firestore";
const ProfesorDashboard = lazy(() => import('./ProfesorDashboard'));
import LandingGames from './components/LandingGames3';
import Login from './Login';
const GamePlayer = lazy(() => import('./GamePlayer'));
// Mitad de un juego en pantalla dual (?dual=0|1, dentro de un iframe; ver components/JuegoDual.jsx)
const MarcoMitadDual = lazy(() => import('./components/JuegoDual').then(m => ({ default: m.MarcoMitadDual })));
const PaginaProfesor = lazy(() => import('./components/PaginaProfesor'));
const FuncionesEjecutivas = lazy(() => import('./FuncionesEjecutivas'));
const IrregularVerbsTest = lazy(() => import('./IrregularVerbsTest'));
import { SolarSystemViewer, APPS } from './components/LandingGames3';
const ImperiosGame = lazy(() => import('./components/ImperiosGame'));
const Orientacion = lazy(() => import('./orientacion/Orientacion'));
const PhishingQuiz = lazy(() => import('./phishing/PhishingQuiz.jsx'));
const CorrectorExamenes = lazy(() => import('./corrector/CorrectorExamenes.jsx'));
const RetoSemana = lazy(() => import('./retoSemana/RetoSemana.jsx'));
const Temas = lazy(() => import('./temas/Temas.jsx'));
const SobrePikt = lazy(() => import('./temas/PaginasInfo.jsx').then(m => ({ default: m.SobrePikt })));
const PrimerosPasos = lazy(() => import('./temas/PaginasInfo.jsx').then(m => ({ default: m.PrimerosPasos })));
const PaginaCentros = lazy(() => import('./temas/PaginasInfo.jsx').then(m => ({ default: m.PaginaCentros })));
const DinamicasAula = lazy(() => import('./dinamicasAula/DinamicasAula'));
const ComunidadesPublico = lazy(() => import('./components/ComunidadesPublico'));
const PaginaRegistroEquipos = lazy(() => import('./PaginaRegistroEquipos'));
const CompeticionPublica = lazy(() => import('./components/CompeticionPublica'));
const PaginaBanco = lazy(() => import('./bancoRecursos/PaginaBanco'));
const HojaInteractiva = lazy(() => import('./ecuaciones/HojaInteractiva'));
const ElegirJuegoFicha = lazy(() => import('./components/ElegirJuegoFicha'));
const QuienEsQuien = lazy(() => import('./QuienEsQuien'));
const QuizManos = lazy(() => import('./manos/QuizManos.jsx'));
const AvatarCuerpo = lazy(() => import('./cuerpo/AvatarCuerpo.jsx'));
const QuienEsQuienHistorico = lazy(() => import('./QuienEsQuienHistorico'));
const BunkerDisparo = lazy(() => import('./BunkerDisparo'));
const JuegoCalamar = lazy(() => import('./JuegoCalamar'));
const EscapeHalloween = lazy(() => import('./EscapeHalloween'));
const MoneyBoard = lazy(() => import('./MoneyBoard'));
const EnigmicLogic = lazy(() => import('./EnigmicLogic'));
const CanguroAlumno = lazy(() => import('./pizarrasVerticales/CanguroReto'));
const DiagnosticoAlumno = lazy(() => import('./diagnostico/DiagnosticoAlumno'));
const SixSeven = lazy(() => import('./SixSeven'));
const BingoCantor = lazy(() => import('./bingo/BingoCantor.jsx'));
const QuizMandos = lazy(() => import('./mandos/QuizMandos.jsx'));
const EscanerMovil = lazy(() => import('./tarjetas/EscanerMovil.jsx'));
const CorrectorMovil = lazy(() => import('./corrector/CorrectorMovil.jsx'));
const NuestraVida = lazy(() => import('./nuestraVida/NuestraVida.jsx'));
const LabMicrobit = lazy(() => import('./labMicrobit/LabMicrobit.jsx'));
const OvniAbduccion = lazy(() => import('./OvniAbduccion'));
const RacingGame3D = lazy(() => import('./RacingGame3D'));
const AvionesGame3D = lazy(() => import('./AvionesGame3D'));
const EsquiGame3D = lazy(() => import('./EsquiGame3D'));
const MandoMovilEsqui = lazy(() => import('./esqui/MandoMovil'));
const ExploracionEspacial = lazy(() => import('./ExploracionEspacial'));
const PiktMatch = lazy(() => import('./piktMatch/PiktMatch'));
const ArcoGame3D = lazy(() => import('./ArcoGame3D'));
const MansionPitagoricaGame = lazy(() => import('./MansionPitagoricaGame'));
const VisitaCole = lazy(() => import('./cole3d/VisitaCole'));
const DisenaObjeto = lazy(() => import('./objetos3d/DisenaObjeto'));
const SimuladorConduccion = lazy(() => import('./conduccion/SimuladorConduccion'));
const InvasoresArcade = lazy(() => import('./invasores/InvasoresArcade'));
const VaniLa = lazy(() => import('./vanila/VaniLa'));
const Visor3D = lazy(() => import('./Visor3D'));
const Aula3D = lazy(() => import('./cole3d/Aula3D'));
const Esculpir3D = lazy(() => import('./Esculpir3D'));
const ComicCreator = lazy(() => import('./comic/ComicCreator'));
const VideosInstagram = lazy(() => import('./components/VideosInstagram'));
const PizarraApp = lazy(() => import('./GestionAula').then(m => ({ default: m.PizarraApp })));
import PiTutorial from './components/PiTutorial';
import SelectorIntereses, { textoIntereses } from './components/SelectorIntereses';
const Retos = lazy(() => import('./Retos'));
import AnnotationOverlay from './components/AnnotationOverlay';
const HerramientasClase = lazy(() => import('./GestionAula'));
const MiniAppViewer = lazy(() => import('./components/MiniAppViewer'));
const TrivialEnvioForm = lazy(() => import('./components/TrivialEnvioForm'));
const TrivialGame = lazy(() => import('./Trivial'));
const QuestionSenderClient = lazy(() => import('./QuestionSenderClient'));
const PartesPlantaGame = lazy(() => import('./PartesPlanta'));
const EtiquetaMe = lazy(() => import('./EtiquetaMe'));
const KartingTrack = lazy(() => import('./KartingTrack'));
const ArkadeHub = lazy(() => import('./MiniArcade/ArkadeHub'));
const VideoQuizzApp = lazy(() => import('./VideoQuizzApp'));
const ClimbingHub = lazy(() => import('./ClimbingHub'));
const WhoKnows = lazy(() => import('./WhoKnows'));
const StudentJoinView = lazy(() => import('./ControlAula').then(m => ({ default: m.StudentJoinView })));

const TUTORIAL_ALUMNO = [
    {
        texto: '¡Hola! Soy Pi 👋 Bienvenido/a a pikt.es. Aquí encontrarás juegos y actividades preparados por tus profesores para aprender de forma divertida.'
    },
    {
        texto: 'Puedes guardar tus resultados para que tu profesor los vea, y modificar tu perfil desde el menú superior. ¡A jugar!'
    },
];

const RUTAS_RESERVADAS = new Set([
  'partes_planta',
  'temas','sobre','primerospasos','centros',
  'populares','inicio',
  'pasapalabra','cazaburbujas','burbujas',
  'pikatron','pikatron_2','plataformas',
  'kartinged','karting','kartinged_multi','karting_multi',
  'aparejados','ruleta','wordle','mathle',
  'thinkhoot','pilive','mathlive','olympiclive','olympic_live',
  'sopa','sopa_letras','question_sender','q-sender',
  'omninteractive','videoquizz','sintaxis','lenguacastellana','listening',
  'etiquetas','etiquetame',
  'geometrix','dibujo','dibujotecnico','dibujo-tecnico','dibujo_tecnico','trigonometria','trigonometría','derivadas','pau','evau','ebau','selectividad','calculo','calculadora','pizarras_verticales','pizarrasverticales','canguro','diagnostico','fracciones','dinero','fichas','funciones','funciones2','geometria_analitica','geometriaanalitica',
  'ecuaciones','oca','domino','musica',
  'algebra','polinomios','estadistica','probabilidad',
  'api','admin','login','app','join','alumno',
  'irregular_verbs','sistema_solar',
  'retos','conectapuntos','sudoku',
  'imperios','geografia','quienesquien','quienhistorico','pizarra','bunker','enigmic','calamar',
  'visor3d','esculpir','comic','piktboard','moneyboard','videos','sixseven','bingo','matesmandos','labmicrobit','vanila','escaperoom','ovni','conducir','carreras','aviones','esqui','exploracion','piktmatch','arco','mansion','micole','objeto3d','aula3d','escapecole','invasores','manos','avatar','orientacion','dinamicas','corrector','retosemana','phishing',
  'comunidades','comunidad','competicion','banco','pdf','imprimir','pruebas','pruebasoficiales','nuestravida',
  'fisica',
  'math_world','primaria','feria','patio',
  'arkade',
  // Vistas por materia (pikt.es/<materia>)
  'mates','matematicas','matecas',
  'lengua','lenguaje',
  'gyh','geohistoria','geo-historia','sociales',
  'fyq','fisic','fisica-quimica','fisicaquimica',
  'bio','biologia',
  'music',
  'tecno','tecnologia',
  'plastica','plastik',
  'idiomas','ingles',
  'edfisica','educacion-fisica',
  'tutoria',
]);

// Enlace compartido de un juego o app (pikt.es/<app>, /fisica/…, /?juego=…). Un profesor con
// sesión ve su panel y no la portada, así que ProfesorDashboard lo abre en la Vista Alumno.
const NO_SON_JUEGO = new Set(['api', 'admin', 'login', 'app', 'join', 'alumno', 'inicio', 'populares']);
const PARAMS_JUEGO = ['juego', 'sopa', 'live', 'sala', 'pizarra', 'gestion'];
// Rutas que checkURL() de LandingGames3 abre pero no están en RUTAS_RESERVADAS ni son id de APPS
const ALIAS_JUEGO = new Set(['duelo-piratas', 'potencias', 'potencias_raices', 'sistemas', 'ecuacion_sistemas', 'racing3d', 'mansionpitagorica', 'tiroconarco', 'misionespacial', 'slalom', 'avion']);
function esEnlaceDeJuego() {
    try {
        const params = new URLSearchParams(window.location.search);
        if (PARAMS_JUEGO.some(p => params.get(p))) return true;
        const slug = window.location.pathname.replace(/^\/+|\/+$/g, '').trim().toLowerCase();
        if (!slug || NO_SON_JUEGO.has(slug) || slug.startsWith('alumno/')) return false;
        return RUTAS_RESERVADAS.has(slug) || ALIAS_JUEGO.has(slug)
            || ['fisica/', 'primaria/', 'fichas/', 'calculadora/', 'patio/', 'phishing/', 'pau/'].some(p => slug.startsWith(p))
            || APPS.some(a => String(a.id).toLowerCase() === slug);
    } catch { return false; }
}

function App() {
    const [usuario, setUsuario] = useState(null);
    const [rol, setRol] = useState(null);
    const [cargando, setCargando] = useState(true);
    // No se pudo leer users/{uid} (sin conexión con Firestore): se avisa y se
    // reintenta, en vez de mostrar el formulario de registro (cambiaría el rol)
    const [sinConexion, setSinConexion] = useState(false);

    // ESTADO PARA EL TOKEN DE DRIVE
    const [googleToken, setGoogleToken] = useState(null);
    const [deepLinkGame, setDeepLinkGame] = useState(null);
    // ?escaner=CODIGO → el móvil del profe como cámara de las tarjetas de PiLive (sin sesión)
    // ?mando=CODIGO → el móvil como mando del Slalom 3D (sin sesión)
    const [mandoEsqui, setMandoEsqui] = useState(() => { try { const v = new URLSearchParams(window.location.search).get('mando'); return v === null ? null : v; } catch { return null; } });
    const [escanerTarjetas, setEscanerTarjetas] = useState(() => { try { const v = new URLSearchParams(window.location.search).get('escaner'); return v === null ? null : v; } catch { return null; } });
    // ?corregir=CODIGO → el móvil del profe como cámara del Corrector de exámenes (sin sesión)
    const [correctorMovil, setCorrectorMovil] = useState(() => { try { return new URLSearchParams(window.location.search).get('corregir'); } catch { return null; } });
    const [mitadDual] = useState(() => { try { return new URLSearchParams(window.location.search).get('dual'); } catch { return null; } });
    const [reinicioMitad, setReinicioMitad] = useState(0);
    const [rutaPublica, setRutaPublica] = useState(null);
    const [vqRecurso, setVqRecurso] = useState(null); // ?vq=ID deep link for VTE VideoQuizz
    const [hojaFqId, setHojaFqId] = useState(null); // ?hojafq=ID hoja interactiva de Física y Química
    const [fichaElegir, setFichaElegir] = useState(null); // ?fc=CÓDIGO: elegir a qué jugar con las preguntas de la ficha
    const [invasoresFicha, setInvasoresFicha] = useState(null); // { recurso, variante } Invasión Pi con las preguntas de una ficha

    // ESTADOS PARA UBICACIÓN
    const [pais, setPais] = useState("");
    const [region, setRegion] = useState("");
    const [poblacion, setPoblacion] = useState("");
    // Intereses del alta: materias de la página principal + «Otros» (texto libre)
    const [intereses, setIntereses] = useState([]);
    const [interesesOtros, setInteresesOtros] = useState("");
    const [otrosActivo, setOtrosActivo] = useState(false);
    // DETECTAR PÁGINA PÚBLICA DE PROFESOR — por slug (/nombre) o por ?p=uid
    const [paginaTarget,    setPaginaTarget]    = useState(null); // { uid } | { slug }
    const [miniappId,         setMiniappId]         = useState(null);
    const [trivialEnvioCode,  setTrivialEnvioCode]  = useState(null);
    const [trivialRecursoId,  setTrivialRecursoId]  = useState(null);
    const [climbing,          setClimbing]          = useState(false);
    const [questionSenderCode,setQuestionSenderCode]= useState(null);
    const [aulaCode,          setAulaCode]          = useState(null); // Control de Aula: alumno vía ?aula=CODE o /join
    const [registroEquiposId, setRegistroEquiposId] = useState(null); // Registro de equipos por enlace ?equipos_registro=<comId>

    // ANNOTATION OVERLAY + PIZARRA DESDE CAPTURA
    const [annotationOpen,   setAnnotationOpen]   = useState(false);
    const [annotationBg,     setAnnotationBg]     = useState(null);
    const [pizarraCaptura,   setPizarraCaptura]   = useState(false);

    // La captura del fondo se hace al recortar la zona (AnnotationOverlay → utils/capturaPantalla)
    const openAnnotation = () => {
        if (annotationOpen) { setAnnotationOpen(false); setAnnotationBg(null); return; }
        setAnnotationOpen(true);
    };

    useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const aula = params.get('aula');
      if (aula !== null) { setAulaCode(aula.toUpperCase()); return; }
      const regEq = params.get('equipos_registro');
      if (regEq) { setRegistroEquiposId(regEq); return; }
      const mid = params.get('miniapp');
      if (mid) { setMiniappId(mid); return; }
      const trivialEnvio = params.get('trivial_envio');
      if (trivialEnvio) { setTrivialEnvioCode(trivialEnvio.toUpperCase()); return; }
      if (params.get('climbing')) { setClimbing(true); return; }
      const trivialR = params.get('trivial');
      if (trivialR) { setTrivialRecursoId(trivialR); return; }
      const qsc = params.get('c');
      if (qsc) { setQuestionSenderCode(qsc.toUpperCase()); return; }
      const hojaFq = params.get('hojafq');
      if (hojaFq) { setHojaFqId(hojaFq); return; }
      const vqId = params.get('vq');
      if (vqId) {
        getDoc(doc(db, 'resources', vqId)).then(snap => {
          if (snap.exists()) setVqRecurso({ id: snap.id, ...snap.data() });
        }).catch(() => {});
        return;
      }
      const uid = params.get('p');
      if (uid) { setPaginaTarget({ uid }); return; }
      const slug = window.location.pathname.replace(/^\//, '').replace(/\/$/, '').trim().toLowerCase();
      if (slug === 'join') { setAulaCode(''); return; }
      // Vuelta a la comunidad tras «Entrar con Google y solicitar unirme» si el login recargó la app en /
      if (!slug && !window.location.search) {
        try {
          const v = JSON.parse(localStorage.getItem('pikt_volver_comunidad') || 'null');
          localStorage.removeItem('pikt_volver_comunidad');
          if (v?.ruta?.startsWith('/comunidad') && Date.now() - v.t < 10 * 60 * 1000) {
            window.history.replaceState({}, '', v.ruta);
            setRutaPublica('comunidades');
            return;
          }
        } catch (_) {}
      }
      if (slug === 'corrector' || slug === 'retosemana' || slug === 'funcionesejecutivas' || slug === 'irregular_verbs' || slug === 'sistema_solar'
          || slug === 'retos' || slug === 'conectapuntos' || slug === 'sudoku'
          || slug === 'partes_planta' || slug === 'etiquetame' || slug === 'karting_track'
          || slug === 'arkade' || slug === 'imperios' || slug === 'whoknows'
          || slug === 'quienesquien' || slug === 'quienhistorico' || slug === 'pizarra' || slug === 'bunker'
          || slug === 'enigmic' || slug === 'calamar' || slug === 'visor3d' || slug === 'esculpir' || slug === 'comic' || slug === 'piktboard'
          || slug === 'moneyboard' || slug === 'videos' || slug === 'sixseven' || slug === 'bingo' || slug === 'matesmandos' || slug === 'labmicrobit' || slug === 'vanila' || slug === 'escaperoom' || slug === 'ovni' || slug === 'conducir' || slug === 'carreras' || slug === 'aviones' || slug === 'esqui' || slug === 'exploracion' || slug === 'piktmatch' || slug === 'arco' || slug === 'mansion' || slug === 'micole' || slug === 'objeto3d' || slug === 'aula3d' || slug === 'escapecole' || slug === 'invasores' || slug === 'manos' || slug === 'avatar' || slug === 'orientacion' || slug === 'dinamicas' || slug === 'canguro' || slug === 'diagnostico' || slug === 'phishing' || slug.startsWith('phishing/')) {
        setRutaPublica(slug.startsWith('phishing/') ? 'phishing' : slug);
        return;
      }
      // Temas por curso (/temas, /temas/<tema>, /temas/progreso, /temas/secuencia?s=…) y páginas informativas
      const slugSinAlumno = slug.replace(/^alumno\//, '');
      if (slugSinAlumno === 'temas' || slugSinAlumno.startsWith('temas/')) { setRutaPublica('temas'); return; }
      if (slugSinAlumno === 'sobre' || slugSinAlumno === 'primerospasos' || slugSinAlumno === 'centros') { setRutaPublica(slugSinAlumno); return; }
      // Hub de escalada y sus subrutas (/escalada, /escalada/whoknows, …)
      if (slug === 'escalada' || slug.startsWith('escalada/')) { setRutaPublica('escalada'); return; }
      // Comunidades públicas (/comunidades, /comunidad/<id>, /comunidad/<id>/curso/<cursoId>)
      if (slug === 'comunidades' || slug === 'comunidad' || slug.startsWith('comunidad/')) { setRutaPublica('comunidades'); return; }
      if (slug === 'competicion' || slug.startsWith('competicion/')) { setRutaPublica('competicion'); return; }
      // El juego de nuestras vidas: solo por enlace (/nuestravida, /nuestravida/<id>)
      if (slug === 'nuestravida' || slug.startsWith('nuestravida/')) { setRutaPublica('nuestravida'); return; }
      // Banco de recursos del profesorado (/banco, /banco/nuevo)
      if (slug === 'banco' || slug.startsWith('banco/')) { setRutaPublica('banco'); return; }
      if (slug && !RUTAS_RESERVADAS.has(slug) && !slug.startsWith('fisica/') && !slug.startsWith('pau/') && !slug.startsWith('primaria/') && !slug.startsWith('fichas/') && !slug.startsWith('calculadora/') && !slug.startsWith('alumno/')) {
        // Check if it's a professor page slug
        getDocs(query(collection(db,'paginas_profesores'), where('slug','==',slug), where('publicada','==',true)))
          .then(snap => { if (!snap.empty) setPaginaTarget({ slug, uid: snap.docs[0].id }); })
          .catch(()=>{});
      }
    }, []);

    // CONTADOR DE VISITANTES ÚNICOS — 1 por dispositivo (guest o logueado). Doc: stats/visitantes
    useEffect(() => {
        let nuevo = false;
        try { nuevo = !localStorage.getItem('pikt_visitante_contado'); } catch { /* sin almacenamiento */ }
        // Activos por día/semana/mes, origen de la visita y página de entrada (panel 📊 del admin)
        import('./utils/estadisticasUso').then(m => m.registrarVisita({ nuevo })).catch(() => {});
        if (!nuevo) return;
        (async () => {
            try {
                await setDoc(doc(db, 'stats', 'visitantes'), { count: increment(1) }, { merge: true });
                localStorage.setItem('pikt_visitante_contado', '1');
            } catch (e) {
                console.warn('Contador visitantes:', e);
            }
        })();
    }, []);

    // Atrás del navegador desde un juego abierto en /temas: se vuelve al tema
    const jugarTema = (recurso) => {
        setRutaPublica(null);
        setFichaElegir({ codigo: null, juego: null, titulo: recurso.titulo, recurso, volverA: window.location.pathname });
    };
    const volverATemas = (ruta) => {
        window.history.pushState({}, '', ruta || '/');
        if (ruta) setRutaPublica('temas');
    };

    // DETECTAR DEEP LINK AL MONTAR (funciona para todos: registrados, sin registrar, invitados)
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        // Código de una ficha PDF (/?fc=FXXXXXX): mismas preguntas y mismo orden que en el papel
        const codigoFicha = params.get('fc');
        if (codigoFicha) {
            import('./utils/fichaCodigo').then(m => m.abrirCodigoFicha(codigoFicha)).then(f => setFichaElegir(f)).catch(e => { console.error('Ficha por código:', e); alert(e.message || 'No se pudo abrir la ficha.'); });
            return;
        }
        // Recurso de PiKT para jugar (/?jp=pikt--…, Banco de recursos «Para jugar»): elegir el juego
        const piktJugar = params.get('jp');
        if (piktJugar) {
            import('./bancoPreguntas/recursosPikt').then(m => m.recursoPiktPorId(piktJugar, { rellenar: true })).then(recurso => {
                // &temas=2,5: temas (hojas) ya elegidos desde el Banco
                const temasIniciales = String(params.get('temas') || '').split(',').filter(Boolean).map(Number).filter(Number.isInteger);
                if (recurso) setFichaElegir({ codigo: null, juego: null, titulo: recurso.titulo, recurso, temasIniciales });
            }).catch(e => console.error('Recurso PiKT:', e));
            return;
        }
        const recursoId = params.get('r');
        if (!recursoId) return;
        // Mitad de la pantalla dual: el recurso llega de la ventana principal, tal cual se abrió allí
        if (params.has('dual')) {
            import('./components/JuegoDual').then(m => {
                const recurso = m.recursoDeVentanaDual();
                if (recurso) { setDeepLinkGame({ recurso, hoja: 'General', modoInicial: params.get('m') || null }); return; }
                if (recursoId === 'dual') return;
                getDoc(doc(db, 'resources', recursoId)).then(snap => {
                    if (snap.exists()) setDeepLinkGame({ recurso: { id: snap.id, ...snap.data() }, hoja: 'General', modoInicial: params.get('m') || null });
                });
            }).catch(e => console.error('Pantalla dual:', e));
            return;
        }
        // Recurso virtual de PiKT (preguntas de las herramientas): se construye en el navegador
        if (recursoId.startsWith('pikt--')) {
            import('./bancoPreguntas/recursosPikt').then(m => m.recursoPiktPorId(recursoId)).then(recurso => {
                if (recurso) setDeepLinkGame({ recurso, hoja: params.get('h') || 'General', modoInicial: params.get('m') || null });
            }).catch(e => console.error('Deep link PiKT:', e));
            return;
        }
        getDoc(doc(db, 'resources', recursoId)).then(snap => {
            if (snap.exists()) {
                // Un enlace compartido (?r=) también cuenta como partida para el ranking de «más jugados»
                import('./utils/valoracionRecursos').then(m => m.contarJugada({ id: snap.id })).catch(() => {});
                setDeepLinkGame({
                    recurso: { id: snap.id, ...snap.data() },
                    hoja: params.get('h') || 'General',
                    modoInicial: params.get('m') || null
                });
            }
        }).catch(e => console.error('Deep link error:', e));
    }, []);

    // 1. ESCUCHAR SI EL USUARIO YA ESTABA LOGUEADO
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUsuario(currentUser);
                await consultarDatosUsuario(currentUser.uid);
            } else {
                setUsuario(null);
                setRol(null);
                setGoogleToken(null);
                progresoCuenta(null);
            }
            setCargando(false);
        });
        return () => unsubscribe();
    }, []);

    // Sin conexión al arrancar: reintentar al volver la red y, por si el aviso
    // «online» no llega (cortafuegos), también cada 15 s
    useEffect(() => {
        if (!sinConexion || !usuario) return;
        const reintentar = () => consultarDatosUsuario(usuario.uid);
        window.addEventListener('online', reintentar);
        const t = setInterval(reintentar, 15000);
        return () => { window.removeEventListener('online', reintentar); clearInterval(t); };
    }, [sinConexion, usuario]); // eslint-disable-line react-hooks/exhaustive-deps

    // Una tarjeta de la landing pide abrirse como ruta pública
    useEffect(() => {
        const handler = (e) => setRutaPublica(e.detail);
        window.addEventListener('pikt-abrir-ruta', handler);
        return () => window.removeEventListener('pikt-abrir-ruta', handler);
    }, []);

    // Escuchar evento de captura de anotación → abrir pizarra
    useEffect(() => {
        const handler = () => setPizarraCaptura(true);
        window.addEventListener('abrirPizarraConCaptura', handler);
        return () => window.removeEventListener('abrirPizarraConCaptura', handler);
    }, []);

    // Progreso en la nube solo para cuentas de alumno (módulo aparte, se carga al necesitarlo)
    const progresoCuenta = (cuenta) => {
        try { if (!cuenta && !localStorage.getItem('pikt_progreso_cuenta')) return; } catch { return; }
        import('./utils/progresoNube').then(m => (cuenta ? m.iniciarProgresoNube(cuenta.uid, cuenta.nombre) : m.detenerProgresoNube(true))).catch(() => {});
    };

    // 2. BUSCAR DATOS EN FIRESTORE
    const consultarDatosUsuario = async (uid) => {
        const docRef = doc(db, "users", uid);
        let docSnap;
        try {
            docSnap = await getDoc(docRef);
        } catch (e) {
            // Típico en el aula: wifi caída o cortafuegos ("client is offline")
            console.warn('No se pudieron leer los datos del usuario:', e);
            setSinConexion(true);
            return;
        }
        setSinConexion(false);

        if (docSnap.exists()) {
            const data = docSnap.data();
            setRol(data.role?.toLowerCase() || null);
            // Cuenta de alumno: el progreso por contenidos se guarda también en Firestore
            progresoCuenta(data.role?.toLowerCase() === 'alumno' ? { uid, nombre: data.displayName || auth.currentUser?.displayName } : null);
            import('./utils/estadisticasUso').then(m => m.registrarCuenta(uid, data.role?.toLowerCase())).catch(() => {});
            setPais(data.pais || "");
            setRegion(data.region || "");
            setPoblacion(data.poblacion || "");
        }
    };

    // 3. GUARDAR NUEVO USUARIO
    const completarRegistro = async (rolElegido) => {
        if (!usuario) return;
        if (!pais || !region || !poblacion) {
            alert("Por favor, completa todos los campos de ubicación.");
            return;
        }

        try {
            await setDoc(doc(db, "users", usuario.uid), {
                uid: usuario.uid,
                email: usuario.email,
                displayName: usuario.displayName,
                photoURL: usuario.photoURL,
                role: rolElegido,
                pais: pais,
                region: region,
                poblacion: poblacion,
                intereses,
                interesesOtros: otrosActivo ? interesesOtros.trim() : "",
                temasPreferidos: textoIntereses(intereses, otrosActivo ? interesesOtros : ""),
                createdAt: new Date()
            });

            setRol(rolElegido);
        } catch (error) {
            console.error("Error guardando datos:", error);
            alert("Error al guardar en la base de datos.");
        }
    };

    const handleLogout = () => {
        signOut(auth);
        setPais(""); setRegion(""); setPoblacion("");
    };

    // Botón flotante + overlays del anotador — se incluye en todas las páginas
    const anotadorUI = (
        <>
            <button
                onClick={openAnnotation}
                title="Anotador: dibuja encima de la pantalla"
                style={{
                    position: 'fixed', bottom: 22, right: 22, zIndex: 9985,
                    width: 48, height: 48, borderRadius: '50%',
                    background: annotationOpen ? '#3b82f6' : 'rgba(30,30,30,0.82)',
                    backdropFilter: 'blur(8px)', border: 'none', cursor: 'pointer',
                    fontSize: 22, boxShadow: '0 4px 16px rgba(0,0,0,0.35)', color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
            >✏️</button>
            {annotationOpen && (
                <AnnotationOverlay
                    bgDataURL={annotationBg}
                    onClose={() => { setAnnotationOpen(false); setAnnotationBg(null); }}
                />
            )}
            {pizarraCaptura && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9989, background: '#f8f9fa' }}>
                    <HerramientasClase initialTool="pizarra" onExit={() => setPizarraCaptura(false)} />
                </div>
            )}
        </>
    );

    if (correctorMovil !== null) return <Suspense fallback={null}><CorrectorMovil codigoInicial={correctorMovil} onExit={() => { setCorrectorMovil(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (mandoEsqui !== null) return <Suspense fallback={null}><MandoMovilEsqui codigoInicial={mandoEsqui} onExit={() => { setMandoEsqui(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (escanerTarjetas !== null) return <Suspense fallback={null}><EscanerMovil codigoInicial={escanerTarjetas} onExit={() => { setEscanerTarjetas(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (rutaPublica === 'nuestravida') return <Suspense fallback={null}><NuestraVida /></Suspense>;
    if (rutaPublica === 'escalada') return <ClimbingHub onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    if (rutaPublica === 'whoknows') return <WhoKnows onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    if (rutaPublica === 'karting_track') return <KartingTrack />;
    if (rutaPublica === 'arkade') return <ArkadeHub onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    if (rutaPublica === 'partes_planta') return <PartesPlantaGame onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    if (rutaPublica === 'etiquetame') return <EtiquetaMe onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    if (rutaPublica === 'funcionesejecutivas') return <><FuncionesEjecutivas onBack={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'irregular_verbs') return <><IrregularVerbsTest />{anotadorUI}</>;
    if (rutaPublica === 'sistema_solar') return <><SolarSystemViewer onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'imperios') return <><ImperiosGame onBack={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'manos') return <><QuizManos onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'temas') return <><Suspense fallback={null}><Temas onJugar={jugarTema} onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>{anotadorUI}</>;
    if (rutaPublica === 'sobre') return <Suspense fallback={null}><SobrePikt onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (rutaPublica === 'centros') return <Suspense fallback={null}><PaginaCentros onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (rutaPublica === 'primerospasos') return <Suspense fallback={null}><PrimerosPasos onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (rutaPublica === 'dinamicas') return <><DinamicasAula onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'retosemana') return <><RetoSemana onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'corrector') return <><CorrectorExamenes onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'phishing') return <><PhishingQuiz onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'orientacion') return <><Orientacion onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'avatar') return <><AvatarCuerpo onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'quienesquien') return <><QuienEsQuien onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'quienhistorico') return <><QuienEsQuienHistorico onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'canguro') return <CanguroAlumno onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    if (rutaPublica === 'diagnostico') return <Suspense fallback={null}><DiagnosticoAlumno onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (rutaPublica === 'enigmic') return <><EnigmicLogic onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'vanila') return <><VaniLa onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'conducir') return <><SimuladorConduccion onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'carreras') return <><RacingGame3D usuario={usuario} alTerminar={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'aula3d') return <Suspense fallback={null}><Aula3D onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (rutaPublica === 'escapecole') return <Suspense fallback={null}><Aula3D inicio="escape" onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (rutaPublica === 'objeto3d') return <Suspense fallback={null}><DisenaObjeto onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (rutaPublica === 'micole') return <Suspense fallback={null}><VisitaCole onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (rutaPublica === 'mansion') return <><MansionPitagoricaGame alTerminar={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'arco') return <><ArcoGame3D alTerminar={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'piktmatch') return <><Suspense fallback={null}><PiktMatch alTerminar={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} /></Suspense>{anotadorUI}</>;
    if (rutaPublica === 'exploracion') return <><ExploracionEspacial alTerminar={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'esqui') return <><EsquiGame3D alTerminar={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'aviones') return <><AvionesGame3D alTerminar={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'ovni') return <><OvniAbduccion onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'invasores') return <><InvasoresArcade onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'labmicrobit') return <><LabMicrobit onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'matesmandos') return <><QuizMandos soloMates onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'bingo') return <><BingoCantor onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'sixseven') return <><SixSeven onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'bunker') return <><BunkerDisparo onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'comic') return <><ComicCreator onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'esculpir') return <><Esculpir3D onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'visor3d') return <><Visor3D onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'videos') return <VideosInstagram onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    if (rutaPublica === 'piktboard' || rutaPublica === 'moneyboard') return <><MoneyBoard onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'escaperoom') return <><EscapeHalloween usuario={usuario} onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'calamar') return <><JuegoCalamar onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'pizarra') return <><div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f1f5f9', overflow: 'auto', padding: '54px 12px 20px' }}><button onClick={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} style={{ position: 'fixed', top: 12, left: 12, zIndex: 10000, padding: '8px 14px', borderRadius: 10, border: 'none', background: '#fff', color: '#334155', fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>← Volver</button><PizarraApp /></div>{anotadorUI}</>;
    if (rutaPublica === 'retos') return <><Retos onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'conectapuntos') return <><Retos initialGame="CONECTA" onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'sudoku') return <><Retos initialGame="SUDOKU" onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />{anotadorUI}</>;
    if (rutaPublica === 'comunidades') {
        const parts = window.location.pathname.split('/').filter(Boolean);
        const comId   = parts[0] === 'comunidad' ? (parts[1] || null) : null;
        const cursoId = parts[2] === 'curso' ? (parts[3] || null) : null;
        return <ComunidadesPublico comunidadId={comId} cursoId={cursoId} onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    }
    if (rutaPublica === 'banco') return <PaginaBanco usuario={usuario} cargando={cargando} onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    if (rutaPublica === 'competicion') {
        const parts = window.location.pathname.split('/').filter(Boolean);
        const compId = parts[0] === 'competicion' ? (parts[1] || null) : null;
        return <CompeticionPublica compId={compId} onExit={() => { setRutaPublica(null); window.history.pushState({}, '', '/'); }} />;
    }

    // Vista del alumno de Control de Aula (no requiere login) — ?aula=CODE o /join
    if (aulaCode !== null) return <StudentJoinView codigoInicial={aulaCode} onExit={() => { setAulaCode(null); window.history.pushState({}, '', '/'); }} />;

    // Registro de uso de equipos por enlace (?equipos_registro=<comId>) — requiere ser miembro.
    if (registroEquiposId) return (
        <Suspense fallback={null}>
            <PaginaRegistroEquipos comId={registroEquiposId} onExit={() => { setRegistroEquiposId(null); window.history.pushState({}, '', '/'); }} />
        </Suspense>
    );

    // Mini-app pública (no requiere login)
    if (miniappId) return <MiniAppViewer miniappId={miniappId} onBack={() => { setMiniappId(null); window.history.pushState({}, '', '/'); }} />;

    // Formulario público de envío de preguntas al Trivial (no requiere login)
    if (trivialEnvioCode) return <TrivialEnvioForm codigoInicial={trivialEnvioCode} onBack={() => { setTrivialEnvioCode(null); window.history.pushState({}, '', '/'); }} />;

    // Enlace directo a un Trivial de un recurso concreto (no requiere login)
    if (climbing) return <ClimbingHub onExit={() => { setClimbing(false); window.history.pushState({}, '', '/'); }} />;

    if (trivialRecursoId) return <TrivialGame recursoIdInicial={trivialRecursoId} onExit={() => { setTrivialRecursoId(null); window.history.pushState({}, '', '/'); }} />;

    // Formulario público de envío de preguntas a cualquier recurso vía código ?c=CODE (no requiere login)
    if (questionSenderCode) return <QuestionSenderClient codigoInicial={questionSenderCode} usuario={usuario} onBack={() => { setQuestionSenderCode(null); window.history.pushState({}, '', '/'); }} />;

    // PÁGINA PÚBLICA DEL PROFESOR (no requiere login)
    if (paginaTarget) return <><PaginaProfesor uid={paginaTarget.uid} onBack={() => { setPaginaTarget(null); window.history.back(); }} />{anotadorUI}</>;

    // Código de una ficha PDF: elegir el juego (mismas preguntas, mismo orden)
    if (invasoresFicha) return <Suspense fallback={null}><InvasoresArcade recurso={invasoresFicha.recurso} varianteInicial={invasoresFicha.variante} onExit={() => { setInvasoresFicha(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (fichaElegir && !deepLinkGame) return <Suspense fallback={null}><ElegirJuegoFicha ficha={fichaElegir}
        onSalir={() => { const r = fichaElegir.volverA; setFichaElegir(null); volverATemas(r); }}
        onElegir={(a) => {
            if (a.tipo === 'ENLACE') { import('./utils/fichaCodigo').then(m => m.irAEnlace(a.enlace, a.extra)); return; }
            if (a.tipo === 'INVASORES') { setInvasoresFicha({ recurso: a.recurso, variante: a.variante }); return; }
            setDeepLinkGame({ recurso: a.recurso, hoja: 'General', modoInicial: a.modo || null });
        }} /></Suspense>;
    if (hojaFqId) return <Suspense fallback={null}><HojaInteractiva hojaId={hojaFqId} onSalir={() => { setHojaFqId(null); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (vqRecurso) return <VideoQuizzApp recursoDirecto={vqRecurso} onBack={() => { setVqRecurso(null); window.history.pushState({}, '', '/'); }} />;

    if (cargando && !deepLinkGame) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Cargando...</div>;

    if (sinConexion && usuario && !deepLinkGame) return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center', alignItems: 'center', height: '100vh', padding: 20, textAlign: 'center', fontFamily: 'sans-serif' }}>
            <div style={{ fontSize: '2.5rem' }}>📡</div>
            <h2 style={{ margin: 0, color: '#2c3e50' }}>No hay conexión con PiKT</h2>
            <p style={{ margin: 0, color: '#555', maxWidth: 420 }}>Comprueba el wifi o la red del centro. Se reintentará solo al volver la conexión.</p>
            <button onClick={() => consultarDatosUsuario(usuario.uid)} style={{ padding: '10px 22px', background: '#2196F3', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' }}>🔄 Reintentar</button>
        </div>
    );

    // DEEP LINK: abrir juego directamente (funciona para todos, incluso sin cuenta)
    if (deepLinkGame && mitadDual !== null) {
        // Cada mitad empieza en la pantalla de inicio del juego (cada lado elige hoja y modo);
        // salir del juego vuelve a esa pantalla en vez de ir a la portada
        return <Suspense fallback={null}><MarcoMitadDual lado={mitadDual}>
            <GamePlayer
                key={reinicioMitad}
                recurso={deepLinkGame.recurso}
                usuario={usuario}
                alTerminar={() => setReinicioMitad(n => n + 1)}
                autoStart={false}
                hojaInicial={deepLinkGame.hoja}
                modoInicial={deepLinkGame.modoInicial}
            />
        </MarcoMitadDual></Suspense>;
    }
    if (deepLinkGame) {
        return <GamePlayer
            recurso={deepLinkGame.recurso}
            usuario={usuario}
            alTerminar={() => setDeepLinkGame(null)}
            autoStart={true}
            hojaInicial={deepLinkGame.hoja}
            modoInicial={deepLinkGame.modoInicial}
        />;
    }

    // SI NO HAY USUARIO, MOSTRAMOS EL NUEVO LOGIN
    if (!usuario) {
        return <><Login setGoogleToken={setGoogleToken} />{anotadorUI}</>;
    }

    // SI HAY USUARIO, MOSTRAMOS LA APP NORMAL
    return (
        <>
        <div style={{ fontFamily: 'Arial' }}>

            {/* Si aún no tiene rol, mostramos la pantalla de registro de datos */}
            {!rol && (
                <div style={{ maxWidth: '500px', margin: '50px auto', backgroundColor: '#fff8e1', padding: '30px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', textAlign: 'center' }}>
                    <h1 style={{ marginBottom: '20px' }}>Bienvenido a PiKT</h1>
                    <img src={usuario.photoURL} alt="Perfil" style={{ borderRadius: '50%', width: '80px', marginBottom: '10px' }} />
                    <h3>Completa tu Perfil</h3>
                    <p>Necesitamos saber de dónde eres para configurar tu cuenta.</p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                        <input type="text" placeholder="País (ej: España)" value={pais} onChange={(e) => setPais(e.target.value)} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
                        <input type="text" placeholder="Región / Provincia" value={region} onChange={(e) => setRegion(e.target.value)} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
                        <input type="text" placeholder="Población / Ciudad" value={poblacion} onChange={(e) => setPoblacion(e.target.value)} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }} />
                    </div>

                    <p style={{ fontWeight: 'bold', marginBottom: 4 }}>¿Qué materias te interesan?</p>
                    <p style={{ fontSize: '0.82rem', color: '#777', marginTop: 0 }}>Puedes marcar varias. Te avisaremos cuando haya herramientas nuevas de tus materias.</p>
                    <div style={{ marginBottom: '20px' }}>
                        <SelectorIntereses intereses={intereses} setIntereses={setIntereses} otros={interesesOtros} setOtros={setInteresesOtros} otrosActivo={otrosActivo} setOtrosActivo={setOtrosActivo} />
                    </div>

                    <p style={{ fontWeight: 'bold' }}>¿Cómo vas a usar la app?</p>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                        <button onClick={() => completarRegistro('profesor')} style={{ padding: '12px 24px', background: '#2196F3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>👨‍🏫 Soy Profesor</button>
                        <button onClick={() => completarRegistro('alumno')} style={{ padding: '12px 24px', background: '#FF9800', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>🎓 Soy Alumno</button>
                    </div>
                    <button onClick={handleLogout} style={{ marginTop: '20px', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}>Cancelar</button>
                </div>
            )}

            {/* Si ya tiene rol, mostramos el Dashboard correspondiente */}
            {rol && (
                <div>
                    {rol?.toLowerCase() === 'profesor' ? (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 20px', background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <img src={usuario.photoURL} alt="User" style={{ width: '30px', borderRadius: '50%' }} />
                                    <span>Hola, <b>{usuario.displayName}</b> ({poblacion})</span>
                                </div>
                                <button onClick={handleLogout} style={{ border: 'none', background: 'none', color: 'red', cursor: 'pointer', fontWeight: 'bold' }}>Salir</button>
                            </div>
                            <ProfesorDashboard usuario={usuario} googleToken={googleToken} abrirEnlaceJuego={esEnlaceDeJuego()} />
                        </div>
                    ) : (
                            <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #0f172a 0%, #1e3a8a 55%, #312e81 100%)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 20px', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', boxShadow: '0 2px 8px rgba(0,0,0,0.2)', alignItems: 'center' }}>
                                    <span style={{ color: 'white' }}>Alumno: <b>{usuario.displayName}</b></span>
                                    <button onClick={handleLogout} style={{ border: 'none', background: 'none', color: 'rgba(255,255,255,0.8)', cursor: 'pointer' }}>Salir</button>
                                </div>
                                <div style={{ width: '90%', maxWidth: '1000px', margin: '0 auto', padding: '0 16px' }}>
                                <LandingGames usuario={usuario} />
                                </div>
                                <PiTutorial
                                    usuario={usuario}
                                    tutorialId="bienvenida_alumno"
                                    pasos={TUTORIAL_ALUMNO}
                                />
                            </div>
                        )}
                </div>
            )}
        </div>

        {anotadorUI}
        </>
    );
}

export default App;