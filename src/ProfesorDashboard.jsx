import { useState, useEffect, useLayoutEffect, useRef, lazy, Suspense } from 'react';
import CargandoChunk from './components/CargandoChunk';
import { db } from './firebase';
import { collection, query, where, getDocs, deleteDoc, doc, addDoc, updateDoc, getDoc, setDoc, orderBy, limit, arrayRemove, deleteField } from 'firebase/firestore';
import { Trash2, Plus, FileSpreadsheet, Bot, BarChart2, Save, X, Pencil, Key, Gamepad2, Edit3, Globe, Search, Copy, Eye, Users, RotateCcw, Send, Zap, UserCircle, LogOut, Menu, Shield, Info, FileText, Medal, Crosshair, Share2 } from 'lucide-react';
import useDrivePicker from 'react-google-drive-picker';
import { procesarArchivoExcel } from './ExcelParser';
import ModalCrearIA from './components/ModalCrearIA';
import { JUEGOS_IA } from './iaRecursos';
import { formatosDisponibles } from './utils/pdfRecurso';
const GamePlayer = lazy(() => import('./GamePlayer'));
const ThinkHootGame = lazy(() => import('./ThinkHootGame'));
const ExpresionArtEscri = lazy(() => import('./ExpresionArtEscri'));
const EditorManual = lazy(() => import('./components/EditorManual'));
const EditorPro = lazy(() => import('./components/EditorPro'));
import UserProfile from './components/UserProfile';
import KofiBoton from './components/KofiBoton';import LandingGames, { ResourceCard } from './components/LandingGames3';
import MenuPublico from './components/MenuPublico';
import GlobalSearch from './components/GlobalSearch';
const TeacherTools = lazy(() => import('./components/TeacherTools'));
const MiniAppAdmin = lazy(() => import('./components/MiniAppAdmin'));
const MathLive = lazy(() => import('./MathLive'));
const OlympicLive = lazy(() => import('./OlympicLive'));
const ModalPdfRecurso = lazy(() => import('./components/ModalPdfRecurso'));
const ModalCompartirRecurso = lazy(() => import('./components/ModalCompartirRecurso'));
const CazaBurbujasGame = lazy(() => import('./CazaBurbujasGame'));
const PikatronRun = lazy(() => import('./PikatronRun'));
const SopaDeLetrasGame = lazy(() => import('./SopaDeLetrasGame'));
const TextWordleGame = lazy(() => import('./TextWordleGame'));
const SintaxisGame = lazy(() => import('./SintaxisGamen2'));


import { MousePointer2, Rocket, Search as SearchIcon, Car, Clock, Headphones } from 'lucide-react';
import useBotonPlegado, { estiloTextoPlegable } from './utils/useBotonPlegado';

// Botón flotante «Salir modo alumno»: a los pocos segundos se queda solo con el icono.
function BotonSalirAlumno({ onClick }) {
    const [plegado, eventos] = useBotonPlegado(4000);
    return (
        <button onClick={onClick} {...eventos} title="Salir modo alumno" style={{ background: '#e74c3c', color: 'white', padding: plegado ? '8px' : '10px 20px', borderRadius: '30px', border: 'none', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', gap: plegado ? 0 : 10, cursor: 'pointer', opacity: plegado ? 0.85 : 1, transition: 'padding .35s ease, gap .35s ease, opacity .25s ease' }}>
            <LogOut size={plegado ? 18 : 20} />
            <span style={estiloTextoPlegable(plegado)}>SALIR MODO ALUMNO</span>
        </button>
    );
}
const InformesJuegos = lazy(() => import('./components/InformesJuegos2'));
const ComunidadesTab = lazy(() => import('./components/ComunidadesTab'));
const CompeticionesTab = lazy(() => import('./components/CompeticionesTab'));
const TrivialPartidasView = lazy(() => import('./components/TrivialPartidasView'));
const TrivialRecursosManager = lazy(() => import('./components/TrivialRecursosManager'));
import PiTutorial from './components/PiTutorial';

const TUTORIAL_PROFESOR = [
    { texto: '¡Hola! Soy Pi 👋 Bienvenido/a a pikt.es. En el menú lateral izquierdo encontrarás los distintos tipos de recursos educativos que puedes crear y gestionar para tus alumnos.' },
    { texto: 'Desde la sección de informes puedes consultar y gestionar los resultados de tus alumnos en los distintos juegos.' },
    { texto: '"Herramientas para el profesor" dispone de utilidades adicionales: generador con IA, importación desde Excel, Google Drive y más. ¡Mucho éxito!' },
];
const EditorProBurbujasPikatron = lazy(() => import('./components/EditorProBurbujasPikatron'));
const EditorQuestionSender = lazy(() => import('./components/EditorQuestionSender'));
const ModalMigrarQsender = lazy(() => import('./components/ModalMigrarQsender'));
const MathWordleGame = lazy(() => import('./MathWordleGame'));
const EditorWordle = lazy(() => import('./components/EditorWordle'));
const EditorOlympic = lazy(() => import('./components/EditorOlympic'));
const EditorSintaxis = lazy(() => import('./components/EditorSintaxis'));
const EditorEtiquetas = lazy(() => import('./components/EditorEtiquetas'));
const EditorLineaTiempo = lazy(() => import('./components/EditorLineaTiempo'));
import EditorListening, { recursoListeningVacio } from './components/EditorListening';
const EditorOmni = lazy(() => import('./components/EditorOmni'));
const EditorPaginaProfesor = lazy(() => import('./components/EditorPaginaProfesor'));
const PaginaProfesor = lazy(() => import('./components/PaginaProfesor'));
const BuscadorPaginas = lazy(() => import('./components/BuscadorPaginas'));
const ComunidadesPublico = lazy(() => import('./components/ComunidadesPublico'));
const EditorVideoQuizz = lazy(() => import('./components/EditorVideoQuizz'));
const VideoTimelineEditor = lazy(() => import('./VideoTimelineEditor'));
const EditorSolarSystem = lazy(() => import('./components/EditorSolarSystem'));
const OmninteractiveApp = lazy(() => import('./OmninteractiveApp'));
const VideoQuizzApp = lazy(() => import('./VideoQuizzApp'));
import BuzonNovedades from './components/BuzonNovedades';
import { mensajeAvisoGuardar } from './utils/encajeTexto';
const BotonVistaJuegos = lazy(() => import('./components/VistaJuegos'));
const BotonImportarPreguntas = lazy(() => import('./components/ImportarPreguntas').then(m => ({ default: m.BotonImportarPreguntas })));
const BotonAnadirIA = lazy(() => import('./components/BotonAnadirIA'));
import { interesesCompletos } from './hooks/useNotificacionesProfesor';
const PresentationEditor = lazy(() => import('./components/PresentationEditor'));
const PresentationList = lazy(() => import('./components/PresentationList'));
const cargarXLSX = () => import('xlsx'); // ~420 KB: se carga solo al leer o exportar un Excel
// ==============================================================================
//  ZONA DE CLAVES (SEGURA)
// ==============================================================================
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const GOOGLE_DEVELOPER_KEY = import.meta.env.VITE_GOOGLE_DEVELOPER_KEY;
// ==============================================================================
// PiLive incluye los antiguos recursos MathLive (ahora «operaciones automáticas» dentro de PiLive)
const tiposDeJuego = (id) => id === 'THINKHOOT' ? ['THINKHOOT', 'MATHLIVE'] : [id];
const filtroTipoJuego = (id) => id === 'THINKHOOT' ? where("tipoJuego", "in", tiposDeJuego(id)) : where("tipoJuego", "==", id);
const TIPOS_JUEGOS = {
    PASAPALABRA: { id: 'PASAPALABRA', label: 'Pasapalabra', color: '#3F51B5', camposConfig: [{ key: 'tiempoTotal', label: 'Tiempo Rosco (seg)', type: 'number', default: 150 }] },
    CAZABURBUJAS: { id: 'CAZABURBUJAS', label: 'Burbujas y Pikatron', color: '#E91E63', camposConfig: [{ key: 'tiempoPregunta', label: 'Tiempo/preg (seg)', type: 'number', default: 20 }, { key: 'numPreguntas', label: 'Nº Preguntas', type: 'number', default: 10 }, { key: 'puntosAcierto', label: 'Pts Acierto', type: 'number', default: 10 }, { key: 'puntosFallo', label: 'Pts Fallo', type: 'number', default: 2 }] },
    
    // --
    // --- AÑADE ESTA LÍNEA PARA SOLUCIONAR EL ERROR ---


    OLYMPICLIVE: { id: 'OLYMPICLIVE', label: 'Olympic Live', color: '#D32F2F', camposConfig: [] },

    // ------
    // --- AÑADIR WORDLE AQUÍ (Color Verde) ---
    WORDLE: { id: 'WORDLE', label: 'Wordle y sopa de letras', color: '#2E7D32', camposConfig: [] },
    // ---
    // --- NUEVO: SOPA DE LETRAS ---
    //SOPA: { id: 'SOPA', label: 'Sopa de Letras', color: '#e67e22', camposConfig: [] },
    APAREJADOS: { id: 'APAREJADOS', label: 'AparejaDOS', color: '#FF9800', camposConfig: [{ key: 'tiempoTotal', label: 'Tiempo Total (seg)', type: 'number', default: 60 }, { key: 'numParejas', label: 'Nº Parejas', type: 'number', default: 8 }, { key: 'puntosPareja', label: 'Pts Pareja', type: 'number', default: 10 }] },
    THINKHOOT: { id: 'THINKHOOT', label: 'Pi-Live', color: '#9C27B0', camposConfig: [{ key: 'tiempoPregunta', label: 'Tiempo/preg (seg)', type: 'number', default: 30 }, { key: 'numPreguntas', label: 'Nº Preguntas', type: 'number', default: 10 }, { key: 'puntosMax', label: 'Puntos Max', type: 'number', default: 120 }, { key: 'puntosMin', label: 'Puntos Min', type: 'number', default: 30 }] },
    RULETA: { id: 'RULETA', label: 'La Ruleta', color: '#f1c40f', camposConfig: [{ key: 'tiempoTurno', label: 'Tiempo Turno (s)', type: 'number', default: 20 }] },
    QUESTION_SENDER: { id: 'QUESTION_SENDER', label: 'Question Sender', color: '#2c3e50', camposConfig: [{ key: 'numPreguntas', label: 'Preguntas a pedir', type: 'number', default: 3 }] },
    // Añade dentro del objeto TIPOS_JUEGOS:
    ETIQUETAS: { id: 'ETIQUETAS', label: 'Etiquetas', color: '#e74c3c', camposConfig: [] },
LINEA_TIEMPO: { id: 'LINEA_TIEMPO', label: 'Línea del Tiempo', color: '#2980b9', camposConfig: [] },
LISTENING_RECURSO: { id: 'LISTENING_RECURSO', label: 'Listening', color: '#8E44AD', camposConfig: [] },
SINTAXIS: { id: 'SINTAXIS', label: 'Sintaxis', color: '#3498db', camposConfig: [] },
OMNINTERACTIVE: { id: 'OMNINTERACTIVE', label: 'Omninteractive', color: '#6D28D9', camposConfig: [] },
VIDEOQUIZZ: { id: 'VIDEOQUIZZ', label: 'VideoQuizz', color: '#DC2626', camposConfig: [] },
SOLAR_SYSTEM: { id: 'SOLAR_SYSTEM', label: 'Sistema Solar', color: '#0f0c29', camposConfig: [] },
};

// Descripción al pasar el ratón por los botones de editor: en qué juegos se usa ese tipo de recurso
const DESC_EDITOR = {
    PASAPALABRA: 'Rosco de letras (A-Z). Se juega en: Pasapalabra, Duelo pirata, Fútbol Quizz y pantalla dual.',
    CAZABURBUJAS: 'Preguntas con 1 correcta y varias incorrectas (+ generador de operaciones y pregunta especial). Se juega en: Burbujas, Test, Pikatron, Plataformas, Bunker, Invasión Pi, Money Board, Luz roja·verde, Racing 3D, Karting, Pilota el avión, Tiro con arco, Mansión Pitagórica, Fútbol Quizz y mandos micro:bit.',
    APAREJADOS: 'Parejas de conceptos (ej. país - capital). Se juega en: AparejaDOS y Fútbol Quizz.',
    THINKHOOT: 'Quiz de 4 opciones. Se juega en: Pi-Live en vivo (con móviles, tarjetas o mandos), Pi-Live individual, Money Board, Luz roja·verde, Bunker y Fútbol Quizz.',
    RULETA: 'Frase oculta + preguntas que dan pistas. Se juega en: La Ruleta, Money Board y Luz roja·verde.',
    QUESTION_SENDER: 'Buzón: tus alumnos te envían preguntas desde su dispositivo y luego las pasas a un juego (Pasapalabra, Burbujas, Pi-Live, Ruleta, AparejaDOS).',
    WORDLE: 'Lista de palabras. Se juega en: Wordle, Sopa de letras, Ahorcado y Fútbol Quizz.',
    SINTAXIS: 'Oraciones para analizar. Se juega en: Sintaxis y el hub de Lengua.',
    ETIQUETAS: 'Imagen con etiquetas que colocar. Se juega en: EtiquetaMe y se puede sacar en ficha PDF.',
    LINEA_TIEMPO: 'Eventos con fecha. Se juega en: Línea del tiempo (ordenar arrastrando) y ficha PDF.',
    LISTENING_RECURSO: 'Audio con preguntas de comprensión. Se juega en: Listening y ficha PDF.',
    OMNINTERACTIVE: 'Hoja interactiva (huecos, crucigrama, sopa…). Se usa en: Omninteractive y Ficha en papel ↔ hoja interactiva.',
    VIDEOQUIZZ: 'Vídeo de YouTube con preguntas en momentos concretos. Se juega en: VideoQuizz.',
    SOLAR_SYSTEM: 'Tour guiado por el sistema solar 3D con narración. Se usa en: Sistema Solar.',
    OLYMPICLIVE: 'Rondas de operaciones y minijuegos. Se juega en: Olympic Live (en vivo).',
};

// MENSAJES DE AYUDA VACÍO
const INSTRUCCIONES_CREACION = {
    PASAPALABRA: "Para crear un Pasapalabra, define preguntas para cada letra del abecedario. Puedes hacerlo manual o usar la IA.",
    CAZABURBUJAS: "Crea preguntas de opción múltiple. Los alumnos deberán explotar la burbuja correcta.",
    THINKHOOT: "Diseña un quiz competitivo tipo Kahoot. Preguntas rápidas y ranking en tiempo real.",
    RULETA: "Define una frase oculta y preguntas cuyas respuestas den pistas para resolverla.",
    APAREJADOS: "Crea parejas de conceptos (Ej: País - Capital). Los alumnos deberán unirlas.",
    QUESTION_SENDER: "Crea un buzón para que tus alumnos te envíen preguntas desde sus dispositivos.",
    OLYMPICLIVE: "Combina minijuegos y rondas de matemáticas en un evento en vivo espectacular.",
    SOLAR_SYSTEM: "Diseña un tour guiado por el sistema solar. Elige los planetas, el texto de narración y la música de fondo."




};

// ¿La URL es la vista alumno del profe (/alumno o /alumno/<app>)?
const esRutaAlumno = (url = window.location.pathname) => /^\/alumno(?=[/?#]|$)/i.test(url);

function ProfesorDashboardInterno({ usuario, googleToken, abrirEnlaceJuego = false }) {
    const [juegoSeleccionado, setJuegoSeleccionado] = useState('PASAPALABRA');
    const [vista, setVista] = useState('MIS_RECURSOS'); // 'MIS_RECURSOS', 'BIBLIOTECA'
    const [recursos, setRecursos] = useState([]);
    const [bibliotecaRecursos, setBibliotecaRecursos] = useState([]);
    const [filtrosInput, setFiltrosInput] = useState({ pais: '', region: '', poblacion: '', tema: '' });
    const [filtrosActivos, setFiltrosActivos] = useState({ pais: '', region: '', poblacion: '', tema: '' });
    const [cargando, setCargando] = useState(false);
    const [perfilProfesor, setPerfilProfesor] = useState(null);
    const [mostrandoCrear, setMostrandoCrear] = useState(false);
    const [mostrandoCrearIA, setMostrandoCrearIA] = useState(false);
    const [mostrandoEditorManual, setMostrandoEditorManual] = useState(false);
    const [mostrandoEditorPro, setMostrandoEditorPro] = useState(false);
    const [mostrandoEditorBurbujasPikatron, setMostrandoEditorBurbujasPikatron] = useState(false);
    const [mostrandoMathWordle, setMostrandoMathWordle] = useState(false);
    const [mostrandoEditorWordle, setMostrandoEditorWordle] = useState(false);
    const [mostrandoEditorOlympic, setMostrandoEditorOlympic] = useState(false); // <--- AÑADE ESTA LÍNEA
    // Añade junto a los otros useState de editores:
    const [mostrandoEditorSintaxis, setMostrandoEditorSintaxis] = useState(false);
    const [mostrandoEditorEtiquetas, setMostrandoEditorEtiquetas] = useState(false);
    const [mostrandoEditorLineaTiempo, setMostrandoEditorLineaTiempo] = useState(false);
    const [mostrandoEditorListening, setMostrandoEditorListening] = useState(false);
    const [mostrandoEditorOmni, setMostrandoEditorOmni] = useState(false);
    const [recursoOmniInicial, setRecursoOmniInicial] = useState(null);
    const [mostrandoEditorVideoQuizz, setMostrandoEditorVideoQuizz] = useState(false);
    const [recursoVQInicial, setRecursoVQInicial] = useState(null);
    const [mostrandoEditorVTE, setMostrandoEditorVTE] = useState(false);
    const [mostrandoEditorSolarSystem, setMostrandoEditorSolarSystem] = useState(false);
    const [paginaProfesorPreview, setPaginaProfesorPreview] = useState(null);
    // Añade este estado junto a los demás en ProfesorDashboard
    const [qSenderAMigrar, setQsenderAMigrar] = useState(null);

    const [recursoResultados, setRecursoResultados] = useState(null);
    const [recursoProbando, setRecursoProbando] = useState(null);
    const [recursoInspeccionando, setRecursoInspeccionando] = useState(null);
    const [recursoPdf, setRecursoPdf] = useState(null); // ficha en papel del recurso
    const [recursoCompartir, setRecursoCompartir] = useState(null); // modal Compartir (enlace, código, compañeros)
    const [listaResultados, setListaResultados] = useState([]);
    const [hostGameData, setHostGameData] = useState(null);
    const [modalCopiarApp, setModalCopiarApp] = useState(null);
    const [datosEditor, setDatosEditor] = useState({ id: null, titulo: '', temas: '', profesorNombre: '', pais: '', region: '', poblacion: '', config: {}, hojas: [], isPrivate: false });
    const [modoVista, setModoVista] = useState(() => {
        if (esRutaAlumno()) return 'ALUMNO';
        // Enlace compartido de un juego (pikt.es/<app>, /?juego=…) abierto con sesión de profesor:
        // se abre en la Vista Alumno (/alumno/<app>), donde LandingGames lo lee de la URL.
        // «Salir modo alumno» devuelve al panel.
        if (abrirEnlaceJuego) {
            const { pathname, search, hash } = window.location;
            window.history.replaceState(window.history.state, '', '/alumno' + (pathname === '/' ? '' : pathname) + search + hash);
            return 'ALUMNO';
        }
        return 'PROFESOR';
    });
    // Menú hamburguesa de la portada pública dentro de la Vista Alumno
    const [vistaMenuAlumno, setVistaMenuAlumno] = useState(null); // null | 'POPULARES' | 'PAGINAS' | 'COMUNIDADES'
    const [paginaAlumnoSlug, setPaginaAlumnoSlug] = useState(null);
    const [popularesAlumno, setPopularesAlumno] = useState([]);
    const navegarMenuAlumno = async (opcion) => {
        setPaginaAlumnoSlug(null);
        if (opcion === 'inicio') {
            setVistaMenuAlumno(null);
            window.history.pushState({}, '', '/'); // el parche de la vista alumno lo deja en /alumno
            window.dispatchEvent(new Event('popstate'));
        } else if (opcion === 'populares') {
            setVistaMenuAlumno('POPULARES');
            try {
                const snap = await getDocs(query(collection(db, 'resources'), orderBy('playCount', 'desc'), limit(15)));
                setPopularesAlumno(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            } catch (e) { console.error(e); }
        } else if (opcion === 'paginas-profesores') setVistaMenuAlumno('PAGINAS');
        else if (opcion === 'comunidades') setVistaMenuAlumno('COMUNIDADES');
    };
    useEffect(() => { if (modoVista !== 'ALUMNO') { setVistaMenuAlumno(null); setPaginaAlumnoSlug(null); } }, [modoVista]);

    // Vista alumno con URL propia: pikt.es/alumno y pikt.es/alumno/<app>. Mientras está
    // activa, las rutas absolutas que empujan los juegos (/sixseven, /math_world…) se
    // cuelgan de /alumno. Layout effect para parchear antes de los efectos de LandingGames.
    useLayoutEffect(() => {
        if (modoVista !== 'ALUMNO') return;
        const h = window.history;
        const { pushState, replaceState } = h;
        const prefijar = (url) => (typeof url === 'string' && url.startsWith('/') && !url.startsWith('//') && !esRutaAlumno(url))
            ? '/alumno' + url.replace(/^\/(?=[?#]|$)/, '')
            : url;
        h.pushState = function (s, t, url) { return pushState.call(this, s, t, prefijar(url)); };
        h.replaceState = function (s, t, url) { return replaceState.call(this, s, t, prefijar(url)); };
        if (!esRutaAlumno()) pushState.call(h, {}, '', '/alumno');
        // Si con «atrás» se sale de /alumno, volvemos a la vista de profesor
        const alVolver = () => { if (!esRutaAlumno()) setModoVista('PROFESOR'); };
        window.addEventListener('popstate', alVolver);
        return () => {
            window.removeEventListener('popstate', alVolver);
            h.pushState = pushState;
            h.replaceState = replaceState;
        };
    }, [modoVista]);
    // /alumno se deshace solo al salir de verdad de la vista alumno, no en la limpieza del
    // efecto de arriba: StrictMode y los Suspense (lazy) la ejecutan y vuelven a montar al
    // cargar, y se perdía /alumno/<app> de un enlace compartido.
    const modoVistaPrevio = useRef(modoVista);
    useEffect(() => {
        if (modoVistaPrevio.current === 'ALUMNO' && modoVista !== 'ALUMNO' && esRutaAlumno()) window.history.replaceState({}, '', '/');
        modoVistaPrevio.current = modoVista;
    }, [modoVista]);
    const [mostrandoPerfil, setMostrandoPerfil] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [modoDashboard, setModoDashboard] = useState('CLASICO'); // 'CLASICO', 'PRO','LIVE', 'BUSCADOR_GLOBAL', 'HERRAMIENTAS', 'LEGAL', 'INFO', 'PRESENTACIONES'
    const [presentacionEditar, setPresentacionEditar] = useState(null); // null = nueva, obj = editar
    const [mostrandoAyudaDashboard, setMostrandoAyudaDashboard] = useState(false); // <--- Ayuda Global
    const [recursoParaElegirModo, setRecursoParaElegirModo] = useState(null);
    const [openPicker] = useDrivePicker();

    useEffect(() => {
        if (usuario) {
            cargarPerfilProfesor();
            setRecursos([]);
            setBibliotecaRecursos([]);
            // Solo cargamos recursos si estamos en modo Clásico o PRO
            if (modoDashboard === 'CLASICO' || modoDashboard === 'PRO' || modoDashboard === 'LIVE') {
                if (vista === 'MIS_RECURSOS') cargarRecursosPropios();
                else cargarBiblioteca();
            }
        }
    }, [usuario, juegoSeleccionado, vista, modoDashboard]);

    const cargarPerfilProfesor = async () => { try { const d = await getDoc(doc(db, "users", usuario.uid)); if (d.exists()) setPerfilProfesor(d.data()); } catch (e) { console.error(e) } };

    const cargarRecursosPropios = async () => {
        setCargando(true);
        try {
            const q = query(collection(db, "resources"), where("profesorUid", "==", usuario.uid), filtroTipoJuego(juegoSeleccionado));
            // Recursos que otros profes han compartido conmigo (solo array-contains: sin índice compuesto)
            const qCompartidos = query(collection(db, "resources"), where("compartidoCon", "array-contains", usuario.uid));
            const [s, sComp] = await Promise.all([getDocs(q), getDocs(qCompartidos).catch(() => null)]);
            const compartidos = (sComp?.docs || []).map(d => ({ ...d.data(), id: d.id, _compartido: true }))
                .filter(r => tiposDeJuego(juegoSeleccionado).includes(r.tipoJuego) && r.profesorUid !== usuario.uid);
            const docs = [...s.docs.map(d => ({ ...d.data(), id: d.id })), ...compartidos].filter(r => {
                if (modoDashboard === 'PRO') {
                    return r.tipo === 'PRO' || r.tipo === 'PRO-BURBUJAS' || r.tipo === 'OLYMPIC' || r.tipo === 'SINTAXIS' || r.tipo === 'ETIQUETAS' || r.tipo === 'LINEA_TIEMPO' || r.tipo === 'LISTENING_RECURSO' || r.tipo === 'OMNI' || r.tipo === 'VIDEOQUIZZ' || r.tipo === 'SOLAR_SYSTEM' || r.format === 'VTE';
                }

                if (modoDashboard === 'LIVE') {
                    return (r.tipo === 'PRO' || r.tipo === 'OLYMPIC') &&
                        (r.tipoJuego === 'THINKHOOT' || r.tipoJuego === 'MATHLIVE' || r.tipoJuego === 'OLYMPICLIVE');
                }


                // En clásico mostramos los que NO sean de ningún tipo PRO
                // (los antiguos Burbujas PRO se ven en Burbujas del Clásico: el editor PRO ya no está en el menú PRO)
                if (r.tipo === 'PRO-BURBUJAS') return r.tipoJuego === 'CAZABURBUJAS';
                return !r.tipo || (r.tipo !== 'PRO' && r.tipo !== 'PRO-BURBUJAS' && r.tipo !== 'OLYMPIC' && r.tipo !== 'SINTAXIS' && r.tipo !== 'ETIQUETAS' && r.tipo !== 'LINEA_TIEMPO' && r.tipo !== 'LISTENING_RECURSO' && r.tipo !== 'OMNI' && r.tipo !== 'VIDEOQUIZZ' && r.tipo !== 'SOLAR_SYSTEM');
            });
            setRecursos(docs);
        } catch (e) { console.error(e) }
        setCargando(false);
    };

    const cargarBiblioteca = async () => {
        setCargando(true);
        try {
            const q = query(collection(db, "resources"), filtroTipoJuego(juegoSeleccionado), where("isPrivate", "==", false), orderBy("playCount", "desc"));
            const s = await getDocs(q);
            const docs = s.docs.map(d => ({ ...d.data(), id: d.id })).filter(d => d.profesorUid !== usuario.uid).filter(r => {
                if (modoDashboard === 'PRO') {
                    // CAMBIO AQUÍ TAMBIÉN
                    return r.tipo === 'PRO' || r.tipo === 'PRO-BURBUJAS' || r.tipo === 'OLYMPIC' || r.tipo === 'SINTAXIS' || r.tipo === 'ETIQUETAS' || r.tipo === 'LINEA_TIEMPO' || r.tipo === 'LISTENING_RECURSO';
                }

                if (modoDashboard === 'LIVE') {
                    return (r.tipo === 'PRO' || r.tipo === 'OLYMPIC') &&
                        (r.tipoJuego === 'THINKHOOT' || r.tipoJuego === 'MATHLIVE' || r.tipoJuego === 'OLYMPICLIVE');
                }

                if (r.tipo === 'PRO-BURBUJAS') return r.tipoJuego === 'CAZABURBUJAS';
                return !r.tipo || (r.tipo !== 'PRO' && r.tipo !== 'OLYMPIC');
            });
            setBibliotecaRecursos(docs);
        } catch (e) { console.error(e); }
        setCargando(false);
    };

    const getRecursosFiltrados = () => {
        return bibliotecaRecursos.filter(r => {
            const clean = (t) => t ? t.toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";
            const f = filtrosActivos;
            return (!f.pais || clean(r.pais).includes(clean(f.pais))) &&
                (!f.region || clean(r.region).includes(clean(f.region))) &&
                (!f.poblacion || clean(r.poblacion).includes(clean(f.poblacion))) &&
                (!f.tema || clean(r.titulo).includes(clean(f.tema)) || (r.temas && clean(r.temas).includes(clean(f.tema))));
        });
    };

    const toggleMenu = () => setMenuOpen(!menuOpen);
    
    // NAVEGACIÓN MENÚ
    // Aplica los defaults de cada modo (sin tocar la URL)
    const aplicarModo = (destino) => {
        setModoDashboard(destino);
        if (destino === 'PRO') setJuegoSeleccionado('WORDLE'); // Burbujas solo en Clásico
        if (destino === 'CLASICO') setJuegoSeleccionado('PASAPALABRA');
        if (destino === 'LIVE') setJuegoSeleccionado('THINKHOOT');
        if (destino === 'INFORMES') setJuegoSeleccionado('PASAPALABRA'); // reset opcional
    };
    const navegar = (destino) => {
        aplicarModo(destino);
        setMenuOpen(false);
        // Refleja la pestaña en la URL (?panel=…) para que se conserve al recargar
        const url = destino === 'CLASICO' ? '/' : `/?panel=${destino.toLowerCase()}`;
        window.history.pushState({}, '', url);
    };

    // Restaura la pestaña desde la URL (?panel=…) al cargar y con atrás/adelante
    useEffect(() => {
        const PANELES = ['CLASICO', 'PRO', 'LIVE', 'BUSCADOR_GLOBAL', 'HERRAMIENTAS', 'PRESENTACIONES', 'MI_PAGINA', 'TRIVIAL', 'TRIVIAL_PARTIDAS', 'TRIVIAL_RECURSOS', 'COMUNIDADES', 'COMPETICIONES', 'INFORMES'];
        const sync = () => {
            const p = new URLSearchParams(window.location.search).get('panel');
            if (p && PANELES.includes(p.toUpperCase())) aplicarModo(p.toUpperCase());
        };
        sync();
        window.addEventListener('popstate', sync);
        return () => window.removeEventListener('popstate', sync);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const ejecutarBusqueda = () => setFiltrosActivos(filtrosInput);
    const limpiarBusqueda = () => { const v = { pais: '', region: '', poblacion: '', tema: '' }; setFiltrosInput(v); setFiltrosActivos(v); };
    const incrementarPopularidad = async (r) => { try { await updateDoc(doc(db, "resources", r.id), { playCount: (r.playCount || 0) + 1 }); } catch (e) { } };

    // Quien recibe un recurso compartido puede quitarlo de su lista (no borra el original)
    const quitarCompartido = async (r) => {
        if (!confirm(`¿Quitar «${r.titulo}» de tus recursos compartidos? El original de ${r.compartidoInfo?.[usuario.uid]?.porNombre || r.profesorNombre || 'su autor'} no se borra.`)) return;
        try {
            await updateDoc(doc(db, "resources", r.id), { compartidoCon: arrayRemove(usuario.uid), [`compartidoInfo.${usuario.uid}`]: deleteField() });
            setRecursos(prev => prev.filter(x => x.id !== r.id));
        } catch (e) { alert(e.message); }
    };

    // Desde la campana: abre el juego/modo donde aparece el recurso compartido
    const abrirCompartido = (r) => {
        const TIPOS_PRO = ['PRO', 'OLYMPIC', 'SINTAXIS', 'ETIQUETAS', 'LINEA_TIEMPO', 'LISTENING_RECURSO', 'OMNI', 'VIDEOQUIZZ', 'SOLAR_SYSTEM'];
        navegar(TIPOS_PRO.includes(r.tipo) || r.format === 'VTE' ? 'PRO' : 'CLASICO');
        if (r.tipoJuego) setJuegoSeleccionado(r.tipoJuego);
        setVista('MIS_RECURSOS');
    };

    // Desde la campana («📬 Tus alumnos te han enviado preguntas»): abre el recurso en su editor,
    // que mete las preguntas del buzón al final de cada hoja
    const abrirRecursoBuzon = async (recursoId) => {
        try {
            const s = await getDoc(doc(db, 'resources', recursoId));
            if (!s.exists()) return alert('Ese recurso ya no existe.');
            const r = { id: s.id, ...s.data() };
            abrirCompartido(r);
            abrirEdicion(r);
        } catch (e) { alert(e.message); }
    };

    const copiarRecurso = async (r) => {
        if (!confirm(`¿Copiar "${r.titulo}"?`)) return;
        try {
            const c = { ...r, profesorUid: usuario.uid, profesorNombre: perfilProfesor?.nombre || usuario.displayName, titulo: `${r.titulo} (Copia)`, playCount: 0, isPrivate: true, origen: r._compartido ? 'compartido' : 'biblioteca', fechaCreacion: new Date(), accessCode: generarCodigoAcceso() };
            // La copia es solo mía: no hereda con quién estaba compartido el original
            delete c.id; delete c._compartido; delete c.compartidoCon; delete c.compartidoInfo;
            await addDoc(collection(db, "resources"), c);
            alert("¡Copiado en tus recursos!");
            if (vista === 'MIS_RECURSOS') cargarRecursosPropios(); else setVista('MIS_RECURSOS');
        } catch (e) { alert(e.message); }
    };

    // --- FUNCIÓN PARA EL EDITOR CLÁSICO (NO TOCAR) ---
    const iniciarCreacion = () => {
        if (modoDashboard === 'PRO' || modoDashboard === 'LIVE') {
            if (juegoSeleccionado === 'CAZABURBUJAS') return iniciarCreacionBurbujasPikatron();
            if (juegoSeleccionado === 'THINKHOOT') return iniciarCreacionPiLive();
            if (juegoSeleccionado === 'WORDLE') return iniciarCreacionWordle(); // <--- AÑADIR ESTO
            if (juegoSeleccionado === 'OLYMPICLIVE') return iniciarCreacionOlympic();
            if (juegoSeleccionado === 'SINTAXIS') return iniciarCreacionSintaxis();
            if (juegoSeleccionado === 'ETIQUETAS') return iniciarCreacionEtiquetas();
            if (juegoSeleccionado === 'LINEA_TIEMPO') return iniciarCreacionLineaTiempo();
            if (juegoSeleccionado === 'LISTENING_RECURSO') { setDatosEditor(recursoListeningVacio(usuario, perfilProfesor)); return setMostrandoEditorListening(true); }
            if (juegoSeleccionado === 'OMNINTERACTIVE') { setRecursoOmniInicial(null); return setMostrandoEditorOmni(true); }
            if (juegoSeleccionado === 'VIDEOQUIZZ') { return setMostrandoEditorVTE(true); }
            if (juegoSeleccionado === 'SOLAR_SYSTEM') {
                setDatosEditor({ id: null, titulo: '', temas: '', profesorNombre: (perfilProfesor?.nombre) || usuario.displayName, pais: perfilProfesor?.pais || '', region: perfilProfesor?.region || '', poblacion: perfilProfesor?.poblacion || '', config: {}, hojas: [], tourConfig: null });
                return setMostrandoEditorSolarSystem(true);
            }
        }


        const conf = {};
        if (TIPOS_JUEGOS[juegoSeleccionado]) {
            TIPOS_JUEGOS[juegoSeleccionado].camposConfig.forEach(c => conf[c.key] = c.default);
        }
        const nuevoRecurso = {
            id: null, titulo: '', temas: '', profesorNombre: (perfilProfesor?.nombre) || usuario.displayName,
            pais: perfilProfesor?.pais || '', region: perfilProfesor?.region || '', poblacion: perfilProfesor?.poblacion || '',
            config: conf, hojas: [{ nombreHoja: 'Nivel 1', preguntas: [] }], isPrivate: juegoSeleccionado === 'QUESTION_SENDER'
        };
        setDatosEditor(nuevoRecurso);
        setMostrandoCrear(true); // Abre el modal de opciones clásico (Manual/IA/Excel)
    };

    // --- NUEVAS FUNCIONES PARA LOS BOTONES PRO ---
    const iniciarCreacionWordle = () => {
        const nuevoRecurso = {
            id: null, titulo: '', temas: '', profesorNombre: usuario.displayName,
            tipo: 'PRO',
            tipoJuego: 'WORDLE', // Importante
            config: { tiempoTotal: 300, numPalabras: 5, aleatorio: true },
            hojas: [{ nombreHoja: 'Nivel 1', palabras: [] }],
            isPrivate: false
        };
        setDatosEditor(nuevoRecurso);
        setMostrandoEditorWordle(true);
    };
    const iniciarCreacionSintaxis = () => {
        const nuevoRecurso = {
            id: null, titulo: '', temas: '',
            profesorNombre: perfilProfesor?.nombre || usuario.displayName,
            pais: perfilProfesor?.pais || '',
            region: perfilProfesor?.region || '',
            poblacion: perfilProfesor?.poblacion || '',
            tipo: 'SINTAXIS', tipoJuego: 'SINTAXIS',
            hojas: [], isPrivate: false,
        };
        setDatosEditor(nuevoRecurso);
        setMostrandoEditorSintaxis(true);
    };

    const iniciarCreacionEtiquetas = () => {
        const nuevoRecurso = {
            id: null, titulo: '', temas: '',
            profesorNombre: perfilProfesor?.nombre || usuario.displayName,
            pais: perfilProfesor?.pais || '',
            region: perfilProfesor?.region || '',
            poblacion: perfilProfesor?.poblacion || '',
            tipo: 'ETIQUETAS', tipoJuego: 'ETIQUETAS',
            hojas: [], isPrivate: false,
        };
        setDatosEditor(nuevoRecurso);
        setMostrandoEditorEtiquetas(true);
    };

    const iniciarCreacionLineaTiempo = () => {
        const nuevoRecurso = {
            id: null, titulo: '', temas: '',
            profesorNombre: perfilProfesor?.nombre || usuario.displayName,
            pais: perfilProfesor?.pais || '',
            region: perfilProfesor?.region || '',
            poblacion: perfilProfesor?.poblacion || '',
            tipo: 'LINEA_TIEMPO', tipoJuego: 'LINEA_TIEMPO',
            hojas: [], isPrivate: false,
        };
        setDatosEditor(nuevoRecurso);
        setMostrandoEditorLineaTiempo(true);
    };

    // 1. CREAR PILIVE (THINKHOOT PRO)
    const iniciarCreacionPiLive = () => {
        const nuevoRecurso = {
            id: null, titulo: '', temas: '', profesorNombre: usuario.displayName,
            tipo: 'PRO', tipoJuego: 'THINKHOOT', // Forzamos ThinkHoot
            config: { numPreguntas: 10, tiempoPregunta: 30, puntosMax: 100, puntosMin: 20, aleatorio: true },
            hojas: [{ nombreHoja: 'Grupo 1', preguntas: [] }]
        };
        setDatosEditor(nuevoRecurso);
        setMostrandoEditorPro(true);
    };

    // 2. CREAR BURBUJAS/PIKATRON PRO (TU NUEVO EDITOR)
    const iniciarCreacionBurbujasPikatron = () => {
        // FORZAMOS LA VISTA DE CAZABURBUJAS PARA VER EL RECURSO AL TERMINAR
        setJuegoSeleccionado('CAZABURBUJAS');

        const nuevoRecurso = {
            id: null, titulo: '', temas: '', profesorNombre: usuario.displayName,
            tipo: 'PRO-BURBUJAS',
            tipoJuego: 'CAZABURBUJAS', // Siempre asociado a este ID de juego
            config: { numPreguntas: 10, tiempoPregunta: 20, puntosAcierto: 10, puntosFallo: 2, aleatorio: true },
            hojas: [{ nombreHoja: 'Nivel 1', preguntas: [] }]
        };
        setDatosEditor(nuevoRecurso);
        setMostrandoEditorBurbujasPikatron(true);
    };

    // 4. CREAR OLYMPIC LIVE
    const iniciarCreacionOlympic = () => {
        const conf = {
            usarMates: true,
            mathCount: 8, mathTime: 30, mathPuntosMax: 30, mathPuntosMin: 20,
            mathTypes: ['POSITIVOS'], mathOps: ['SUMA'], mathMin: 1, mathMax: 10,
            aleatorio: true, numPreguntas: 4
        };
        const nuevoRecurso = {
            id: null, titulo: '', temas: '', profesorNombre: usuario.displayName,
            tipo: 'OLYMPIC', // <-- Clave para diferenciarlo
            tipoJuego: 'OLYMPICLIVE',
            config: conf, hojas: [{ nombreHoja: 'Rondas', preguntas: [] }], isPrivate: false
        };
        setDatosEditor(nuevoRecurso);
        setMostrandoEditorOlympic(true);
    };


    const abrirEdicion = async (recursoLocal) => {
        try {
            const docRef = doc(db, "resources", recursoLocal.id);
            const docSnap = await getDoc(docRef);

            let dataFresca;
            if (docSnap.exists()) {
                dataFresca = { ...docSnap.data(), id: docSnap.id };
            } else {
                alert("El recurso no existe, usando copia local.");
                dataFresca = JSON.parse(JSON.stringify(recursoLocal));
            }

            if (!dataFresca.hojas) dataFresca.hojas = [{ nombreHoja: 'General', preguntas: [] }];
            if (!dataFresca.config) dataFresca.config = {};

            setDatosEditor(dataFresca);
            // ... dentro de abrirEdicion, después de setDatosEditor(dataFresca) ...

            if (dataFresca.tipo === 'PRO-BURBUJAS') {
                setMostrandoEditorBurbujasPikatron(true);
            }
            else if (dataFresca.tipo === 'OLYMPIC') {
                setMostrandoEditorOlympic(true);
            }

            else if (dataFresca.tipo === 'PRO') {
                // Los recursos con operaciones (antiguo MathLive) se editan en el editor de PiLive
                if (dataFresca.tipoJuego === 'WORDLE') { // <--- AHORA SÍ ENTRA AQUÍ
                    setMostrandoEditorWordle(true);
                }
                else {
                    setMostrandoEditorPro(true);
                }
            }
            else if (dataFresca.tipoJuego === 'SINTAXIS') {
                setMostrandoEditorSintaxis(true);
            }
            else if (dataFresca.tipoJuego === 'ETIQUETAS') {
                setMostrandoEditorEtiquetas(true);
            }
            else if (dataFresca.tipoJuego === 'LINEA_TIEMPO') {
                setMostrandoEditorLineaTiempo(true);
            }
            else if (dataFresca.tipoJuego === 'LISTENING_RECURSO') {
                setMostrandoEditorListening(true);
            }
            else if (dataFresca.tipoJuego === 'OMNINTERACTIVE' || dataFresca.tipo === 'OMNI') {
                setRecursoOmniInicial(dataFresca);
                setMostrandoEditorOmni(true);
            }
            else if (dataFresca.tipoJuego === 'VIDEOQUIZZ' || dataFresca.tipo === 'VIDEOQUIZZ' || dataFresca.youtubeUrl) {
                if (dataFresca.format === 'VTE') {
                    setMostrandoEditorVTE(true);
                } else {
                    setRecursoVQInicial(dataFresca);
                    setMostrandoEditorVideoQuizz(true);
                }
            }
            else if (dataFresca.tipoJuego === 'SOLAR_SYSTEM' || dataFresca.tipo === 'SOLAR_SYSTEM') {
                setDatosEditor(dataFresca);
                setMostrandoEditorSolarSystem(true);
            }
            else {
                setMostrandoEditorManual(true); // Clásico
            }


                                 
            

        } catch (error) {
            console.error(error);
        }
    };

    const eliminarRecurso = async (id) => {
        if (!id) return;
        if (confirm("¿Borrar?")) {
            await deleteDoc(doc(db, "resources", id));
            setRecursos(prev => prev.filter(r => r.id !== id));
        }
    };
    const generarCodigoAcceso = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let r = ''; for (let i = 0; i < 5; i++) r += c.charAt(Math.floor(Math.random() * c.length)); return r; };
    const mostrarCodigo = async (r) => { if (r.accessCode) return alert(`🔑 ${r.accessCode}`); const c = generarCodigoAcceso(); await updateDoc(doc(db, "resources", r.id), { accessCode: c }); alert(`Nuevo: ${c}`); cargarRecursosPropios(); };

    const guardarRecursoFinal = async (extraData = {}) => {
        if (!datosEditor.titulo) return alert("Falta Título");
        if (datosEditor.hojas.length === 0 && datosEditor.tipoJuego !== 'SOLAR_SYSTEM') return alert("Falta Hoja");

        // --- VALIDACIÓN DIFERENCIADA POR TIPO DE JUEGO ---

        // CASO 1: WORDLE (Validamos 'palabras')
        if (datosEditor.tipoJuego === 'WORDLE') {
            // Usamos ?. para seguridad, por si alguna hoja no tuviera el array
            const totalPalabras = datosEditor.hojas.reduce((a, h) => a + (h.palabras?.length || 0), 0);
            if (totalPalabras === 0) return alert("Añade al menos una palabra a la lista.");
        }

        // CASO 2: QUESTION SENDER (No requiere preguntas iniciales)
        else if (juegoSeleccionado === 'QUESTION_SENDER') {
            // Pasa sin validar contenido, ya que se llena después
        }

        // CASO SOLAR_SYSTEM (Validación propia en EditorSolarSystem)
        else if (datosEditor.tipoJuego === 'SOLAR_SYSTEM') {
            // Ya validado en el editor
        }

        


        // CASO 3: RESTO DE JUEGOS (Validamos 'preguntas' o generador)
        else {
            // IMPORTANTE: Usamos (h.preguntas?.length || 0) para evitar el error "undefined reading length"
            const totalPreguntasManuales = datosEditor.hojas.reduce((a, h) => a + (h.preguntas?.length || 0), 0);

            const esProBurbujas = datosEditor.tipo === 'PRO-BURBUJAS';
            const tieneGeneradorMath = datosEditor.config?.mathCount > 0;

            // Burbujas clásico: generador o pregunta especial por hoja también valen sin preguntas manuales
            const tieneExtrasHoja = datosEditor.hojas.some(h => parseInt(h.mathConfig?.mathCount || 0) > 0 || h.preguntaEspecial?.activo);
            if ((esProBurbujas && tieneGeneradorMath) || tieneExtrasHoja) {
                // Válido: Tiene generador matemático activado
            } else if (totalPreguntasManuales === 0) {
                return alert("Añade preguntas manuales o configura el generador.");
            }
        }

        // --- AVISO: preguntas que pueden no verse enteras en algún juego ---
        try {
            const aviso = mensajeAvisoGuardar({ hojas: datosEditor.hojas }, juegoSeleccionado);
            if (aviso && !window.confirm(aviso)) return;
        } catch (e) { console.warn('aviso de encaje', e); }

        // --- GUARDADO EN FIREBASE ---
        try {
            const dataToSave = {
                ...datosEditor,
                ...extraData,           // sobrescribe campos concretos (ej: isFinished: true)
                // Al editar un recurso compartido conmigo, el dueño sigue siendo su autor
                profesorUid: (datosEditor.id && datosEditor.profesorUid) || usuario.uid,
                tipoJuego: juegoSeleccionado, // Aseguramos el tipo seleccionado
                fechaCreacion: new Date()
            };

            delete dataToSave.id;

            // hojasCodes siempre: permite "Recibir preguntas" en cualquier juego
            dataToSave.hojasCodes = datosEditor.hojas.map(h => h.accessCode).filter(c => c);
            if (juegoSeleccionado === 'QUESTION_SENDER') {
                dataToSave.targetGame = datosEditor.targetGame || 'PASAPALABRA';
            }

            if (datosEditor.id) {
                await updateDoc(doc(db, "resources", datosEditor.id), dataToSave);
                alert("Actualizado correctamente");
            } else {
                dataToSave.accessCode = generarCodigoAcceso();
                dataToSave.playCount = 0;
                dataToSave.origen = 'manual';
                await addDoc(collection(db, "resources"), dataToSave);
                alert("Recurso creado correctamente");
            }

            // Cerrar todos los editores
            setMostrandoEditorManual(false);
            setMostrandoEditorPro(false);
            setMostrandoEditorBurbujasPikatron(false);
            setMostrandoEditorWordle(false); // <--- Cerramos el de Wordle
            setMostrandoEditorOlympic(false);
            setMostrandoEditorSintaxis(false);
            cargarRecursosPropios();
            return true; // el editor manual borra el buzón de preguntas de alumnos solo si se guardó
        } catch (e) {
            console.error(e);
            alert("Error al guardar: " + e.message);
        }
    };
    const handleFileUpload = async (e) => { const f = e.target.files[0]; if (f) { try { const h = await procesarArchivoExcel(f, juegoSeleccionado); setDatosEditor(p => ({ ...p, hojas: h, titulo: f.name.split('.')[0] })); setMostrandoCrear(false); setMostrandoEditorManual(true); } catch (err) { alert(err.message); } } };
    const procesarCreacionIA = () => { setMostrandoCrear(false); setMostrandoCrearIA(true); };


    // --- NUEVA FUNCIÓN PARA LEER EL ARCHIVO DE DRIVE ---
    // --- FUNCIÓN DE IMPORTACIÓN ROBUSTA (GOOGLE SHEETS Y EXCEL) ---
    const procesarArchivoDrive = async (fileId, oauthToken, mimeType) => {
        console.log("Iniciando importación...", { fileId, mimeType, tieneToken: !!oauthToken });

        // 1. CHEQUEO DE SEGURIDAD
        if (!oauthToken) {
            alert("⚠️ ERROR DE SESIÓN: No se detecta el token de Google Drive.\n\nPor favor, cierra sesión (botón Salir) y vuelve a entrar con Google para renovar los permisos.");
            return;
        }

        try {
            setCargando(true);

            // 2. CONSTRUIR URL DE DESCARGA
            let url;
            // Si es nativo de Google (Sheet), hay que EXPORTARLO
            if (mimeType === 'application/vnd.google-apps.spreadsheet') {
                url = `https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`;
            }
            // Si es un Excel subido (.xlsx), se descarga directo
            else {
                url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
            }

            // 3. PETICIÓN A GOOGLE
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${oauthToken}`
                }
            });

            if (!response.ok) {
                const errorText = await response.text(); // Leemos el detalle del error de Google
                console.error("Error respuesta Google:", response.status, errorText);

                if (response.status === 401) throw new Error("Token caducado. Cierra sesión y vuelve a entrar.");
                if (response.status === 403) throw new Error("Permiso denegado. Asegúrate de que el archivo es tuyo.");
                throw new Error(`Error ${response.status} al descargar.`);
            }

            // 4. PROCESAMIENTO DEL ARCHIVO (Igual que antes)
            const blob = await response.blob();
            const arrayBuffer = await blob.arrayBuffer();
            const XLSX = await cargarXLSX();
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });

            let nuevasHojas = [];

            workbook.SheetNames.forEach((nombreHoja, index) => {
                const worksheet = workbook.Sheets[nombreHoja];
                const datos = XLSX.utils.sheet_to_json(worksheet, { header: 1 }); // Matriz pura

                if (datos && datos.length > 0) {
                    let preguntasDeEstaHoja = [];

                    datos.forEach(fila => {
                        if (!fila || fila.length === 0) return;

                        // Convertir a String seguro para evitar errores
                        const A = fila[0] ? String(fila[0]).trim() : "";
                        const B = fila[1] ? String(fila[1]).trim() : "";

                        // LÓGICA PASAPALABRA (A: Letra, B: Pregunta, C: Respuesta)
                        if (juegoSeleccionado === 'PASAPALABRA' && A && B) {
                            const C = fila[2] ? String(fila[2]).trim() : "";
                            preguntasDeEstaHoja.push({
                                id: Date.now() + Math.random(),
                                letra: A.toUpperCase(),
                                estado: 'pendiente',
                                pregunta: B,
                                respuesta: C,
                                tipo: 'texto'
                            });
                        }
                        // LÓGICA CAZABURBUJAS (A: Pregunta, B: Correcta, C...: Incorrectas)
                        else if (juegoSeleccionado === 'CAZABURBUJAS' && A && B) {
                            const incorrectas = fila.slice(2).map(x => x ? String(x).trim() : "").filter(x => x !== "");
                            preguntasDeEstaHoja.push({
                                id: Date.now() + Math.random(),
                                pregunta: A,
                                correcta: B,
                                respuesta: B, // Compatibilidad
                                incorrectas: incorrectas.length > 0 ? incorrectas : ["Respuesta Incorrecta 1"],
                                tiempo: 20
                            });
                        }
                        // LÓGICA APAREJADOS (A: Concepto 1, B: Concepto 2)
                        else if (juegoSeleccionado === 'APAREJADOS' && A && B) {
                            preguntasDeEstaHoja.push({
                                id: Date.now() + Math.random(),
                                tipo: 'pareja',
                               terminoA: A,
                                terminoB: B
                            });
                        }
                        // LÓGICA WORDLE (A: Palabra)
                        else if (juegoSeleccionado === 'WORDLE' && A) {
                            if (A.length >= 4 && A.length <= 9) preguntasDeEstaHoja.push(A.toUpperCase());
                        }
                        // Añade en el bloque que abre el editor correcto tras importar:
                        else if (juegoSeleccionado === 'SINTAXIS') setMostrandoEditorSintaxis(true);
                    });

                    if (preguntasDeEstaHoja.length > 0) {
                        if (juegoSeleccionado === 'WORDLE') {
                            nuevasHojas.push({ nombreHoja, palabras: preguntasDeEstaHoja });
                        } else {
                            nuevasHojas.push({ nombreHoja, preguntas: preguntasDeEstaHoja });
                        }
                    }
                }
            });

            if (nuevasHojas.length === 0) {
                alert("⚠️ Archivo leído pero sin datos válidos.\nRevisa que las columnas A y B tengan contenido.");
            } else {
                setDatosEditor(prev => ({
                    ...prev,
                    hojas: nuevasHojas,
                    titulo: prev.titulo || "Importado de Drive"
                }));
                setMostrandoCrear(false);

                // Abrir el editor correcto
                if (juegoSeleccionado === 'WORDLE') setMostrandoEditorWordle(true);
                else if (juegoSeleccionado === 'CAZABURBUJAS') {
                    if (modoDashboard === 'PRO') setMostrandoEditorBurbujasPikatron(true);
                    else setMostrandoEditorManual(true);
                }
                else if (juegoSeleccionado === 'THINKHOOT') {
                    if (modoDashboard === 'PRO' || modoDashboard === 'LIVE') setMostrandoEditorPro(true);
                    else setMostrandoEditorManual(true);
                }

                else setMostrandoEditorManual(true);

                alert(`✅ ¡Importado! Se han creado ${nuevasHojas.length} niveles.`);
            }

        } catch (error) {
            console.error("ERROR CRÍTICO DRIVE:", error);
            alert(`❌ Error al importar: ${error.message}`);
        } finally {
            setCargando(false);
        }
    };



    const handleOpenPicker = () => {
        openPicker({
            clientId: GOOGLE_CLIENT_ID,
            developerKey: GOOGLE_DEVELOPER_KEY,
            viewId: "DOCS",
            token: googleToken,
            showUploadView: true,
            showUploadFolders: true,
            supportDrives: true,
            multiselect: false,
            // Aceptamos tanto Hojas de Google como Excel
            mimetypes: ["application/vnd.google-apps.spreadsheet", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
            callbackFunction: (data) => {
                if (data.action === 'picked') {
                    // --- AQUÍ ESTABA EL ERROR ---
                    const doc = data.docs[0];

                    // Antes tenías: procesarArchivoDrive(fileId, googleToken);
                    // FALTABA EL TERCER PARÁMETRO (doc.mimeType)

                    procesarArchivoDrive(doc.id, googleToken, doc.mimeType);
                }
            }
        });
    };
    const confirmarCopiaAplicacion = async () => {
        if (!modalCopiarApp) return;

        // 1. Detectamos el juego de destino y el origen
        const appDestino = modalCopiarApp.targetGame || 'PASAPALABRA';

        let recursoFresco = modalCopiarApp;
        try {
            const snap = await getDoc(doc(db, "resources", modalCopiarApp.id));
            if (snap.exists()) recursoFresco = { ...snap.data(), id: snap.id };
        } catch (e) { console.error("Usando datos locales"); }

        // Configuración por defecto
        const conf = {};
        if (TIPOS_JUEGOS[appDestino]) {
            TIPOS_JUEGOS[appDestino].camposConfig.forEach(c => conf[c.key] = c.default);
        }

        // --- 2. TRANSFORMACIÓN SEGURA ---
        const hojasL = recursoFresco.hojas.map(h => ({
            nombreHoja: h.nombreHoja,
            preguntas: (h.preguntas || []).map(p => {

                // >>> SALVAGUARDA: Si NO es Question Sender, copiamos TODO intacto <<<
                if (recursoFresco.tipoJuego !== 'QUESTION_SENDER') {
                    return { ...p };
                }

                // >>> SOLO SI ES QUESTION SENDER: LIMPIAMOS Y ADAPTAMOS <<<

                // CASO A: PASAPALABRA
                if (appDestino === 'PASAPALABRA') {
                    return {
                        letra: p.letra || 'A',
                        pregunta: p.pregunta || '',
                        respuesta: p.respuesta || ''
                    };
                }

                // CASO B: APAREJADOS (Transformamos a TerminoA/B)
                else if (appDestino === 'APAREJADOS') {
                    return {
                        terminoA: p.pregunta || '',
                        terminoB: p.respuesta || ''
                    };
                }

                // CASO C: RESTO (Test: Burbujas, etc.)
                else {
                    return {
                        pregunta: p.pregunta || '',
                        correcta: p.respuesta || '',
                        respuesta: p.respuesta || '',
                        incorrectas: Array.isArray(p.incorrectas)
                            ? p.incorrectas
                            : [p.incorrecta1, p.incorrecta2, p.incorrecta3].filter(Boolean)
                    };
                }
                // Al crear objetos nuevos aquí, los nombres de alumnos se eliminan.
            })
        }));

        try {
            await addDoc(collection(db, "resources"), {
                titulo: `[IMPORT] ${recursoFresco.titulo}`,
                temas: recursoFresco.temas || '',
                profesorUid: usuario.uid,
                profesorNombre: perfilProfesor?.nombre || usuario.displayName,
                pais: perfilProfesor?.pais || '',
                region: perfilProfesor?.region || '',
                poblacion: perfilProfesor?.poblacion || '',
                tipoJuego: appDestino,
                config: conf,
                hojas: hojasL,
                isPrivate: true,
                origen: 'question_sender',
                playCount: 0,
                fechaCreacion: new Date(),
                accessCode: generarCodigoAcceso()
            });

            alert(`Recurso convertido exitosamente a ${TIPOS_JUEGOS[appDestino]?.label || appDestino}`);
            setModalCopiarApp(null);

            // Redirigimos
            setJuegoSeleccionado(appDestino);
            setVista('MIS_RECURSOS');
            cargarRecursosPropios();

        } catch (e) {
            console.error(e);
            alert("Error al copiar: " + e.message);
        }
    };

    const prepararJuegoEnVivo = (r) => {
        incrementarPopularidad(r);
        const hojas = (r.hojas && r.hojas.length > 0) ? r.hojas.map(x => x.nombreHoja) : ["Por defecto"];
        hojas.unshift("General");
        setHostGameData({ recurso: r, fase: 'CONFIG_HOST', hojasDisponibles: hojas, hojaElegida: 'General' });
    };

    const confirmarLanzamientoHost = async () => {
        const sala = Math.floor(100000 + Math.random() * 900000).toString();
        const r = hostGameData.recurso;
        const esAleatorio = r.config?.aleatorio !== false; // Por defecto es aleatorio en PRO, false si se desmarca
        const limitePreguntas = parseInt(r.config?.numPreguntas) || 10;
        
        let pool = [];

        // 1. SELECCIÓN DE PREGUNTAS
        if (hostGameData.hojaElegida === 'General') {
            if (esAleatorio) {
                // MODO GENERAL ALEATORIO: Mezclar todas las hojas
                if (r.hojas) r.hojas.forEach(h => pool.push(...h.preguntas));
                pool.sort(() => Math.random() - 0.5);
            } else {
                // MODO GENERAL NO ALEATORIO: Solo preguntas de la PRIMERA hoja en orden
                if (r.hojas && r.hojas.length > 0) pool = [...r.hojas[0].preguntas];
            }
        } else {
            // HOJA ESPECÍFICA
            const h = r.hojas ? r.hojas.find(x => x.nombreHoja === hostGameData.hojaElegida) : null;
            if (h) {
                pool = [...h.preguntas];
                if (esAleatorio) pool.sort(() => Math.random() - 0.5);
                // Si no es aleatorio, se queda con el orden original
            }
        }

        // EAE no necesita preguntas — el juego las genera internamente
        if (r.tipoJuego === 'EAE') {
            const myHostId  = usuario?.uid || "host_invitado_" + Date.now();
            await setDoc(doc(db, "live_games", sala), {
                hostId: myHostId, recursoId: r.id || 'temp_id',
                recursoTitulo: r.titulo || 'ExpresionArt&Escri',
                estado: 'LOBBY', jugadores: {}, mensajes: {},
                config: { tiempoRonda: parseInt(r.config?.tiempoRonda) || 60 },
                tipoJuego: 'EAE', anfitrionesUsados: [], palabrasUsadas: [], rondaActual: 0,
                timestamp: new Date(),
            });
            setHostGameData({ ...hostGameData, codigoSala: sala, fase: 'LIVE' });
            return;
        }

        // Con operaciones automáticas (antiguo MathLive) se puede jugar sin preguntas propias
        if ((!pool || pool.length === 0) && !r.config?.isMathLive) return alert("No hay preguntas disponibles con esa configuración.");
        pool = pool || [];

        // 2. RECORTAR Y ADAPTAR FORMATO
        const pFin = pool.slice(0, limitePreguntas).map(p => {
            // Protegemos los juegos PRO y OLYMPIC para que no destruya el tipo de pregunta
            if (r.tipo !== 'PRO' && r.tipo !== 'OLYMPIC' && r.tipoJuego !== 'OLYMPICLIVE') {
                return { ...p, q: p.pregunta, a: p.correcta || p.respuesta, tipo: (p.incorrectas?.length > 0) ? 'MULTIPLE' : 'SIMPLE', opcionesFijas: (p.incorrectas?.length > 0) ? [p.correcta || p.respuesta, ...p.incorrectas].sort(() => Math.random() - 0.5) : [] };
            }
            return p;
        });

        // Si no hay usuario registrado, generamos un ID temporal y un nombre por defecto
        const myHostId = usuario?.uid || "host_invitado_" + Date.now();
        const myHostName = usuario?.displayName || "Profe Invitado";






        await setDoc(doc(db, "live_games", sala), {
            hostId: myHostId, // Usamos el ID seguro
            recursoId: r.id || 'temp_id',
            recursoTitulo: r.titulo,
            profesorNombre: myHostName,
            config: r.config,
            preguntas: pFin,
            estado: 'LOBBY',
            indicePregunta: 0,
            jugadores: {},
            respuestasRonda: {},
            timestamp: new Date(),
            tipoJuego: r.tipoJuego
        });
        setHostGameData({ ...hostGameData, codigoSala: sala, fase: 'LIVE' });
    };

    const abrirResultados = async (r) => { setRecursoResultados(r); setListaResultados([]); const q = query(collection(db, "ranking"), where("recursoId", "==", r.id)); const s = await getDocs(q); setListaResultados(s.docs.map(d => d.data())); };
    const descargarCSV = () => { let csv = "Jugador,Puntos\n" + listaResultados.map(r => `${r.jugador},${r.aciertos || r.puntuacion}`).join("\n"); const l = document.createElement("a"); l.href = encodeURI("data:text/csv;charset=utf-8," + csv); l.download = "notas.csv"; l.click(); };
    const probarJuego = (r) => { incrementarPopularidad(r); setRecursoProbando(r); };

    
    // --- LÓGICA DE SELECCIÓN DE JUEGO ---
    if (hostGameData?.fase === 'LIVE') {
        // 1. Si es de Olimpiadas, cargamos el motor Olímpico
        if (hostGameData.recurso.tipoJuego === 'OLYMPICLIVE') {
            return <OlympicLive isHost={true} codigoSala={hostGameData.codigoSala} usuario={usuario} onExit={() => setHostGameData(null)} />;
        }

        // 2. Si el recurso tiene la marca de MathLive, cargamos ese archivo
        if (hostGameData.recurso.config?.isMathLive) {
            return <MathLive isHost={true} codigoSala={hostGameData.codigoSala} usuario={usuario} onExit={() => setHostGameData(null)} />;
        }

        // 3. ExpresionArt&Escri (Pictionary + Tabú)
        if (hostGameData.recurso?.tipoJuego === 'EAE') {
            return <ExpresionArtEscri isHost={true} codigoSala={hostGameData.codigoSala} usuario={usuario} onExit={() => setHostGameData(null)} />;
        }

        // 4. Si no es ninguno de los anteriores, cargamos el ThinkHoot normal
        return <ThinkHootGame isHost={true} codigoSala={hostGameData.codigoSala} usuario={usuario} onExit={() => setHostGameData(null)} />;
    }





    // --- LÓGICA DE RENDERIZADO DE JUEGOS ---
    if (recursoProbando) {

        // CASO 1: PIKATRON
        if (recursoProbando.tipoJuego === 'PIKATRON') {
            return (
                <PikatronRun
                    recurso={recursoProbando}
                    usuario={perfilProfesor || usuario}
                    onExit={() => setRecursoProbando(null)}
                />
            );
        }

        // CASO 2: CAZABURBUJAS PRO (Usamos el componente nuevo, no GamePlayer)
        if (recursoProbando.tipo === 'PRO-BURBUJAS' && recursoProbando.tipoJuego === 'CAZABURBUJAS') {
            return (
                <CazaBurbujasGame
                    recurso={recursoProbando}
                    usuario={perfilProfesor || usuario}
                    alTerminar={() => setRecursoProbando(null)}
                />
            );
        }

        // --- NUEVO CASO: WORDLE / SOPA ---
        if (recursoProbando.tipoJuego === 'WORDLE') {
            return <TextWordleGame recursoInicial={recursoProbando} usuario={perfilProfesor || usuario} onExit={() => setRecursoProbando(null)} />;
        }
        if (recursoProbando.tipoJuego === 'SOPA') {
            return <SopaDeLetrasGame recursoInicial={recursoProbando} usuario={perfilProfesor || usuario} onExit={() => setRecursoProbando(null)} />;
        }

        // CASO SINTAXIS
        if (recursoProbando.tipoJuego === 'SINTAXIS') {
            return (
                <SintaxisGame
                    recurso={recursoProbando}
                    onExit={() => setRecursoProbando(null)}
                />
            );
        }

        // CASO OMNINTERACTIVE
        if (recursoProbando.tipoJuego === 'OMNINTERACTIVE') {
            return <OmninteractiveApp recursoDirecto={recursoProbando} onBack={() => setRecursoProbando(null)} />;
        }

        // CASO VIDEOQUIZZ
        if (recursoProbando.tipoJuego === 'VIDEOQUIZZ' || recursoProbando.tipo === 'VIDEOQUIZZ' || recursoProbando.youtubeUrl) {
            return <VideoQuizzApp recursoDirecto={recursoProbando} onBack={() => setRecursoProbando(null)} />;
        }

        // CASO 3: RECURSOS CLÁSICOS (Usa el reproductor antiguo GamePlayer)
        return (
            <div style={{ background: '#2f3640', minHeight: '100vh' }}>
                <div style={{ background: '#f1c40f', padding: '10px', textAlign: 'center' }}>
                    MODO PRUEBA
                    <button onClick={() => setRecursoProbando(null)} style={{ marginLeft: 20 }}>Cerrar</button>
                </div>
                <GamePlayer
                    recurso={recursoProbando}
                    usuario={usuario}
                    alTerminar={() => setRecursoProbando(null)}
                />
            </div>
        );
    }
    if (modoVista === 'ALUMNO') return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #0f172a 0%, #1e3a8a 55%, #312e81 100%)', position: 'relative' }}>
            <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999 }}>
                <BotonSalirAlumno onClick={() => setModoVista('PROFESOR')} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-start', gap: 12, padding: '10px 20px', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', boxShadow: '0 2px 8px rgba(0,0,0,0.2)', alignItems: 'center' }}>
                <MenuPublico onNavegar={navegarMenuAlumno} />
                <span style={{ color: 'white' }}>Alumno: <b>{usuario.displayName}</b></span>
            </div>
            {vistaMenuAlumno === null && (
                <div style={{ width: '90%', maxWidth: '1000px', margin: '0 auto', padding: '0 16px' }}>
                    <LandingGames usuario={usuario} />
                </div>
            )}
            {vistaMenuAlumno === 'POPULARES' && (
                <div style={{ background: 'rgba(255,255,255,0.95)', padding: '30px', borderRadius: '20px', width: '90%', maxWidth: '1000px', margin: '30px auto', boxSizing: 'border-box' }}>
                    <button onClick={() => navegarMenuAlumno('inicio')} style={{ background: '#eef2ff', color: '#3730a3', border: 'none', padding: '8px 14px', borderRadius: 10, fontWeight: 700, cursor: 'pointer', marginBottom: 12 }}>← Volver al inicio</button>
                    <h2 style={{ textAlign: 'center', color: '#2c3e50', margin: '0 0 24px' }}>🔥 Los Juegos Más Populares</h2>
                    {popularesAlumno.length === 0 && <p style={{ textAlign: 'center', color: '#94a3b8' }}>Cargando…</p>}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                        {popularesAlumno.map(r => <ResourceCard key={r.id} r={r} onClick={() => window.open(`${window.location.origin}/?r=${r.id}`, '_blank')} />)}
                    </div>
                </div>
            )}
            <Suspense fallback={<CargandoChunk />}>
                {vistaMenuAlumno === 'PAGINAS' && (paginaAlumnoSlug
                    ? <PaginaProfesor slug={paginaAlumnoSlug} onBack={() => setPaginaAlumnoSlug(null)} />
                    : <BuscadorPaginas onSelect={slug => setPaginaAlumnoSlug(slug)} onBack={() => navegarMenuAlumno('inicio')} />)}
                {vistaMenuAlumno === 'COMUNIDADES' && (
                    <ComunidadesPublico onExit={() => navegarMenuAlumno('inicio')} />
                )}
            </Suspense>
        </div>
    );

    if (mostrandoMathWordle) {
        return (
            <MathWordleGame
                usuario={perfilProfesor || usuario}
                onExit={() => setMostrandoMathWordle(false)}
            />
        );
    }





    // ==============================================================================
    //  RENDERIZADO PRINCIPAL
    // ==============================================================================
    return (
        <div className={`pd-panel${modoDashboard === 'INFORMES' ? ' pd-completo' : ''}`} style={{ padding: '20px', margin: '0 auto', fontFamily: 'Arial', position: 'relative', minHeight: '100vh', background: '#e3f2fd' }}> {/* FONDO AZUL CLARO */}
            {/* --- AÑADE ESTA LÍNEA O NO SE APLICARÁ NINGÚN DISEÑO --- */}
            <ResponsiveStyles />
            {/* -------------------------------------------------------- */}
            {/* --- MENÚ HAMBURGUESA --- */}
            <button onClick={toggleMenu} style={styles.menuButton}><Menu size={32} color="#2c3e50" /></button>
            {menuOpen && (<div style={styles.menuOverlay} onClick={toggleMenu}><div style={styles.menuPanel} onClick={(e) => e.stopPropagation()}>
                <div style={styles.menuHeader}><h2 style={styles.menuTitle}>Menú</h2><button onClick={toggleMenu} style={styles.closeButton}><X size={28} color="#2c3e50" /></button></div>
                <ul style={styles.menuList}>
                    <li style={styles.menuItem} onClick={() => navegar('CLASICO')}>Recursos Clásicos</li>
                    <li style={styles.menuItem} onClick={() => navegar('PRO')}>Recursos PRO</li>
                    <li style={styles.menuItem} onClick={() => navegar('LIVE')}>Recursos Live</li>   {/* ← NUEVO */}
                    <li style={styles.menuItem} onClick={() => window.location.assign('/temas')}>📚 Temas por curso</li>
                    <li style={styles.menuItem} onClick={() => window.location.assign('/primerospasos')}>🚀 Primeros pasos</li>
                    <li style={styles.menuItem} onClick={() => navegar('BUSCADOR_GLOBAL')}>Buscador de Recursos</li>
                    <li style={styles.menuItem} onClick={() => navegar('HERRAMIENTAS')}>Herramientas del Profesor</li>
                    {/* 📊 Presentaciones → ahora dentro de "Herramientas del Profesor" */}
                    <li style={styles.menuItem} onClick={() => navegar('MI_PAGINA')}>🌐 Mi Página</li>
                    {/* 🎯 Trivial → ahora dentro de "Recursos PRO" */}
                    <li style={styles.menuItem} onClick={() => navegar('COMUNIDADES')}>👥 Comunidades</li>
                    <li style={styles.menuItem} onClick={() => navegar('COMPETICIONES')}>🏆 Competiciones</li>

                    {/* Privacidad y Datos → movido al pie del menú, junto al logo */}
                    <li style={styles.menuItem} onClick={() => {
                        setMenuOpen(false);
                        window.open('/guia-pikt-es.html', '_blank');
                    }}>
                        Más Información
                    </li>
                </ul>
                <div style={{ padding: '20px', textAlign: 'center' }}>
                    <KofiBoton />
                </div>
                <div style={styles.menuFooter}>
                    <span
                        onClick={() => { setMenuOpen(false); window.open('https://www.pikt.es/politica.html', '_blank'); }}
                        style={styles.menuFooterLink}
                    >
                        Privacidad y Datos
                    </span>
                    <span style={{ margin: '0 8px' }}>·</span>
                    PiKT © 2024
                </div></div></div>)}

            {/* BARRA SUPERIOR (PERFIL, AYUDA) */}
            <div className="pd-barra" style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '10px' }}>
                <button onClick={() => navegar('INFORMES')} style={{ ...styles.helpButtonTop, background: '#1565C0' }} title="Informes de Juegos">
                    <BarChart2 size={20} color="white" />
                </button>

                <PiTutorial
                    usuario={usuario}
                    tutorialId="bienvenida_profesor"
                    pasos={TUTORIAL_PROFESOR}
                    inline={true}
                />

                <BuzonNovedades usuario={usuario} onIr={navegar} onAbrirPerfil={() => setMostrandoPerfil(true)} onAbrirCompartido={abrirCompartido} onAbrirRecurso={abrirRecursoBuzon} />

                <button onClick={() => setModoVista('ALUMNO')} style={{ background: 'white', color: '#1565C0', border: 'none', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', boxShadow:'0 2px 5px rgba(0,0,0,0.1)' }}><Eye size={18} /> Vista Alumno</button>
                <button onClick={() => setMostrandoPerfil(true)} style={{ position: 'relative', background: 'white', color: '#8E24AA', border: 'none', padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', boxShadow:'0 2px 5px rgba(0,0,0,0.1)' }}><UserCircle size={18} /> Mi Perfil
                    {perfilProfesor && !interesesCompletos(perfilProfesor) && (
                        <span title="Completa tus intereses" style={{ position: 'absolute', top: -4, right: -4, width: 14, height: 14, borderRadius: '50%', background: '#e74c3c', border: '2px solid white' }} />
                    )}
                </button>
            </div>

            {/* Aviso rojo: profe sin intereses (o con categorías que ya no existen) */}
            {perfilProfesor && !interesesCompletos(perfilProfesor) && (
                <div onClick={() => setMostrandoPerfil(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', background: '#fdecea', border: '2px solid #e74c3c', borderRadius: 14, padding: '12px 16px', margin: '-12px 0 24px', cursor: 'pointer', boxShadow: '0 4px 14px rgba(231,76,60,0.18)' }}>
                    <span style={{ fontSize: '1.6rem' }}>🎯</span>
                    <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ fontWeight: 800, color: '#c0392b' }}>Completa tus intereses</div>
                        <div style={{ fontSize: '0.86rem', color: '#7b241c' }}>Indica qué materias te interesan para que te avisemos cuando haya una herramienta nueva de tu área.</div>
                    </div>
                    <button onClick={e => { e.stopPropagation(); setMostrandoPerfil(true); }}
                        style={{ background: '#e74c3c', color: 'white', border: 'none', borderRadius: 10, padding: '9px 16px', fontWeight: 800, cursor: 'pointer' }}>
                        Rellenar ahora
                    </button>
                </div>
            )}

            {/* --- CONTENIDO SEGÚN MODO --- */}

            {/* 0. PRESENTACIONES — lista */}
            {modoDashboard === 'PRESENTACIONES' && presentacionEditar === null && (
                <PresentationList
                    usuario={usuario}
                    onNew={() => setPresentacionEditar({})}
                    onEdit={(pres) => setPresentacionEditar(pres)}
                />
            )}

            {/* 0b. PRESENTACIONES — editor */}
            {modoDashboard === 'PRESENTACIONES' && presentacionEditar !== null && (
                <PresentationEditor
                    usuario={usuario}
                    presentacionInicial={presentacionEditar}
                    onClose={() => setPresentacionEditar(null)}
                    onSaved={(id) => setPresentacionEditar(prev => ({ ...prev, id }))}
                />
            )}

            {/* 1. BUSCADOR GLOBAL */}
            {modoDashboard === 'BUSCADOR_GLOBAL' && (
                <GlobalSearch usuario={usuario} onCopy={copiarRecurso} tiposJuegos={TIPOS_JUEGOS} onInspect={setRecursoInspeccionando} />
            )}

            {/* 2. HERRAMIENTAS */}
            {modoDashboard === 'HERRAMIENTAS' && (
                <TeacherTools
                    usuario={usuario}
                    googleToken={googleToken}
                    perfilProfesor={perfilProfesor}
                    onOpenEditorOmni={recurso => {
                        setRecursoOmniInicial(recurso || null);
                        setMostrandoEditorOmni(true);
                    }}
                />
            )}
            {modoDashboard === 'INFORMES' && <InformesJuegos usuario={usuario} googleToken={googleToken} />}
            {modoDashboard === 'COMUNIDADES' && <ComunidadesTab usuario={usuario} />}
            {modoDashboard === 'COMPETICIONES' && <CompeticionesTab usuario={usuario} />}
            {modoDashboard === 'TRIVIAL' && (
                <div style={{ maxWidth: 600, margin: '0 auto', padding: '20px 0' }}>
                    <button onClick={() => navegar('PRO')} style={estiloVolverTrivial}>← Volver a Recursos PRO</button>
                    <h2 style={{ fontWeight: 800, fontSize: 28, marginBottom: 32, color: '#2c3e50' }}>🎯 Trivial</h2>
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                        <button
                            onClick={() => navegar('TRIVIAL_PARTIDAS')}
                            style={{ flex: 1, minWidth: 200, padding: '28px 20px', borderRadius: 16, border: '2px solid #e67e22', background: 'white', cursor: 'pointer', textAlign: 'left', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
                        >
                            <div style={{ fontSize: 36, marginBottom: 10 }}>🏆</div>
                            <div style={{ fontWeight: 700, fontSize: 18, color: '#2c3e50', marginBottom: 6 }}>Gestionar partidas</div>
                            <div style={{ fontSize: 13, color: '#7f8c8d' }}>Lanza y controla partidas en vivo con tus alumnos</div>
                        </button>
                        <button
                            onClick={() => navegar('TRIVIAL_RECURSOS')}
                            style={{ flex: 1, minWidth: 200, padding: '28px 20px', borderRadius: 16, border: '2px solid #9b59b6', background: 'white', cursor: 'pointer', textAlign: 'left', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
                        >
                            <div style={{ fontSize: 36, marginBottom: 10 }}>📝</div>
                            <div style={{ fontWeight: 700, fontSize: 18, color: '#2c3e50', marginBottom: 6 }}>Crear un trivial</div>
                            <div style={{ fontSize: 13, color: '#7f8c8d' }}>Crea y edita tus propios juegos de trivial con preguntas</div>
                        </button>
                    </div>
                </div>
            )}
            {(modoDashboard === 'TRIVIAL_PARTIDAS' || modoDashboard === 'TRIVIAL_RECURSOS') && (
                <button onClick={() => navegar('TRIVIAL')} style={estiloVolverTrivial}>← Volver a Trivial</button>
            )}
            {modoDashboard === 'TRIVIAL_PARTIDAS' && <TrivialPartidasView usuario={usuario} />}
            {modoDashboard === 'TRIVIAL_RECURSOS' && <TrivialRecursosManager usuario={usuario} />}

            {/* MI PÁGINA */}
            {modoDashboard === 'MI_PAGINA' && !paginaProfesorPreview && (
                <EditorPaginaProfesor
                    usuario={perfilProfesor || usuario}
                    onPreview={(uid) => setPaginaProfesorPreview(uid)}
                />
            )}
            {modoDashboard === 'MI_PAGINA' && paginaProfesorPreview && (
                <PaginaProfesor
                    uid={paginaProfesorPreview}
                    onBack={() => setPaginaProfesorPreview(null)}
                />
            )}

            {/* 3. LEGAL / INFO */}
            {(modoDashboard === 'LEGAL' || modoDashboard === 'INFO') && (
                <div style={{ padding: '40px', background: 'white', borderRadius: '15px', textAlign: 'center' }}>
                    <h2 style={{color:'#2c3e50'}}>{modoDashboard === 'LEGAL' ? 'Política de Privacidad' : 'Más Información'}</h2>
                    <p style={{color:'#777'}}>Contenido informativo pendiente de redacción.</p>
                </div>
            )}

            {/* 4. MODOS CLÁSICO Y PRO (RECURSOS) */}
            {(modoDashboard === 'CLASICO' || modoDashboard === 'PRO' || modoDashboard === 'LIVE') && (
                <>{modoDashboard === 'CLASICO' && (
                    <div className="game-type-scroll" style={{ marginBottom: '20px' }}>
                        {Object.values(TIPOS_JUEGOS)
                            .filter(j => j.id !== 'WORDLE' && j.id !== 'OLYMPICLIVE' && j.id !== 'SINTAXIS' && j.id !== 'ETIQUETAS' && j.id !== 'LINEA_TIEMPO' && j.id !== 'LISTENING_RECURSO' && j.id !== 'OMNINTERACTIVE' && j.id !== 'VIDEOQUIZZ' && j.id !== 'SOLAR_SYSTEM')
                            .map(j => (
                                <button key={j.id} onClick={() => setJuegoSeleccionado(j.id)} title={DESC_EDITOR[j.id]} style={{ padding: '8px 16px', borderRadius: '20px', border: 'none', background: juegoSeleccionado === j.id ? j.color : 'white', color: juegoSeleccionado === j.id ? 'white' : '#555', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                                    {j.label}
                                </button>
                            ))}
                    </div>
                )}


                    {modoDashboard === 'PRO' && (<div style={{ marginBottom: '20px', textAlign: 'center' }}><h1 style={{ color: '#9C27B0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}><Zap size={32} /> RECURSOS PRO</h1></div>)}

                    {modoDashboard === 'LIVE' && (
                        <div style={{ marginBottom: '20px', textAlign: 'center' }}>
                            <h1 style={{ color: '#D32F2F', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                <Zap size={32} /> RECURSOS LIVE
        </h1>
                        </div>
                    )}


                    {/* BARRA DE TÍTULO Y BOTONES DE ACCIÓN */}
                    {/* BARRA DE TÍTULO Y BOTONES DE ACCIÓN RESPONSIVA */}
                    <div className="dashboard-header-row">
                        <h2>
                            {vista === 'MIS_RECURSOS'
                                ? (modoDashboard === 'PRO' || modoDashboard === 'LIVE' ? `Recursos: ${TIPOS_JUEGOS[juegoSeleccionado]?.label}` : `Mis Recursos`)
                                : `Biblioteca`}
                        </h2>
                        <div className="action-group">
                            {/* BOTÓN CREAR (OVALADO) */}
                            {vista === 'MIS_RECURSOS' && (
                                <button
                                    onClick={iniciarCreacion}
                                    className="header-btn"
                                    style={{
                                        background: '#2ecc71', color: 'white',
                                        padding: '10px 20px', borderRadius: '30px'
                                    }}
                                >
                                    <Plus size={20} /> <span className="btn-text">Crear Nuevo</span>
                                </button>
                            )}

                            {/* BOTÓN BIBLIOTECA (OVALADO) */}
                            {(juegoSeleccionado !== 'QUESTION_SENDER' && modoDashboard === 'CLASICO') && (
                                <button
                                    onClick={() => setVista(vista === 'MIS_RECURSOS' ? 'BIBLIOTECA' : 'MIS_RECURSOS')}
                                    className="header-btn"
                                    style={{ background: '#2980b9', color: 'white', padding: '10px 20px', borderRadius: '30px' }}
                                >
                                    <Globe size={18} /> <span className="btn-text">{vista === 'MIS_RECURSOS' ? "Biblioteca" : "Mis Recursos"}</span>
                                </button>
                            )}

                            {/* BOTONES PRO (OVALADOS 20px) */}
                            {modoDashboard === 'PRO' && (
                                <>
                                  

                                    {/* Burbujas: solo en Clásico (los recursos PRO-BURBUJAS antiguos se ven y editan allí) */}

                                  

                                    {/* --- AÑADE ESTO: NUEVO BOTÓN MATH WORDLE --- */}
                                    <button
                                        onClick={() => setJuegoSeleccionado('WORDLE')} title={DESC_EDITOR.WORDLE}
                                        className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            // Si está seleccionado, fondo verde, si no blanco
                                            background: juegoSeleccionado === 'WORDLE' ? '#2E7D32' : 'white',
                                            color: juegoSeleccionado === 'WORDLE' ? 'white' : '#555'
                                        }}
                                    >

                                        



                                        <FileText size={16} /> <span className="btn-text">Wordle</span>
                                    </button>
                                    {/* ------------------------------------------- */}

                                    
                                   
                                  

                            
                            <button
                                onClick={() => setJuegoSeleccionado('SINTAXIS')} title={DESC_EDITOR.SINTAXIS}
                                className="header-btn"
                                style={{
                                    padding: '8px 20px', borderRadius: '20px',
                                    background: juegoSeleccionado === 'SINTAXIS' ? '#3498db' : 'white',
                                    color: juegoSeleccionado === 'SINTAXIS' ? 'white' : '#555'
                                }}
                            >
                                <FileText size={16} /> <span className="btn-text">Sintaxis</span>
                            </button>
                                    <button onClick={() => setJuegoSeleccionado('ETIQUETAS')} title={DESC_EDITOR.ETIQUETAS} className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            background: juegoSeleccionado === 'ETIQUETAS' ? '#e74c3c' : 'white',
                                            color: juegoSeleccionado === 'ETIQUETAS' ? 'white' : '#555'
                                        }}>
                                        <Crosshair size={16} /> <span className="btn-text">Etiquetas</span>
                                    </button>
                                    <button onClick={() => setJuegoSeleccionado('LINEA_TIEMPO')} title={DESC_EDITOR.LINEA_TIEMPO} className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            background: juegoSeleccionado === 'LINEA_TIEMPO' ? '#2980b9' : 'white',
                                            color: juegoSeleccionado === 'LINEA_TIEMPO' ? 'white' : '#555'
                                        }}>
                                        <Clock size={16} /> <span className="btn-text">Línea Tiempo</span>
                                    </button>
                                    <button onClick={() => setJuegoSeleccionado('LISTENING_RECURSO')} title={DESC_EDITOR.LISTENING_RECURSO} className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            background: juegoSeleccionado === 'LISTENING_RECURSO' ? '#8E44AD' : 'white',
                                            color: juegoSeleccionado === 'LISTENING_RECURSO' ? 'white' : '#555'
                                        }}>
                                        <Headphones size={16} /> <span className="btn-text">Listening</span>
                                    </button>
                                    <button onClick={() => setJuegoSeleccionado('OMNINTERACTIVE')} title={DESC_EDITOR.OMNINTERACTIVE} className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            background: juegoSeleccionado === 'OMNINTERACTIVE' ? '#6D28D9' : 'white',
                                            color: juegoSeleccionado === 'OMNINTERACTIVE' ? 'white' : '#555'
                                        }}>
                                        <FileText size={16} /> <span className="btn-text">Omni</span>
                                    </button>
                                    <button onClick={() => setJuegoSeleccionado('VIDEOQUIZZ')} title={DESC_EDITOR.VIDEOQUIZZ} className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            background: juegoSeleccionado === 'VIDEOQUIZZ' ? '#DC2626' : 'white',
                                            color: juegoSeleccionado === 'VIDEOQUIZZ' ? 'white' : '#555'
                                        }}>
                                        <FileText size={16} /> <span className="btn-text">VideoQuizz</span>
                                    </button>
                                    <button onClick={() => setJuegoSeleccionado('SOLAR_SYSTEM')} title={DESC_EDITOR.SOLAR_SYSTEM} className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            background: juegoSeleccionado === 'SOLAR_SYSTEM' ? '#0f0c29' : 'white',
                                            color: juegoSeleccionado === 'SOLAR_SYSTEM' ? 'white' : '#555'
                                        }}>
                                        <span style={{fontSize:14}}>🪐</span> <span className="btn-text">Solar</span>
                                    </button>
                                    <button onClick={() => navegar('TRIVIAL')} className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            background: 'white', color: '#555'
                                        }}>
                                        <span style={{fontSize:14}}>🎯</span> <span className="btn-text">Trivial</span>
                                    </button>

                                </>
                            )}

                            {modoDashboard === 'LIVE' && (
                                <>
                                    <button onClick={() => setJuegoSeleccionado('THINKHOOT')} title={DESC_EDITOR.THINKHOOT} className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            background: juegoSeleccionado === 'THINKHOOT' ? '#9C27B0' : 'white',
                                            color: juegoSeleccionado === 'THINKHOOT' ? 'white' : '#555'
                                        }}>
                                        <Zap size={16} /> <span className="btn-text">Pi-Live</span>
                                    </button>
                                    <button onClick={() => setJuegoSeleccionado('OLYMPICLIVE')} title={DESC_EDITOR.OLYMPICLIVE} className="header-btn"
                                        style={{
                                            padding: '8px 20px', borderRadius: '20px',
                                            background: juegoSeleccionado === 'OLYMPICLIVE' ? '#D32F2F' : 'white',
                                            color: juegoSeleccionado === 'OLYMPICLIVE' ? 'white' : '#555'
                                        }}>
                                        <Medal size={16} /> <span className="btn-text">Olympic</span>
                                    </button>
                                </>
                            )}



                        </div>
                    </div>


                    {vista === 'BIBLIOTECA' && (<div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '10px', marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}><span style={{ fontWeight: 'bold', color: '#666' }}><Search size={16} /> Filtros:</span><input placeholder="Tema..." value={filtrosInput.tema} onChange={e => setFiltrosInput({ ...filtrosInput, tema: e.target.value })} style={inputFilter} /><input placeholder="País" value={filtrosInput.pais} onChange={e => setFiltrosInput({ ...filtrosInput, pais: e.target.value })} style={inputFilter} /><input placeholder="Región" value={filtrosInput.region} onChange={e => setFiltrosInput({ ...filtrosInput, region: e.target.value })} style={inputFilter} /><input placeholder="Población" value={filtrosInput.poblacion} onChange={e => setFiltrosInput({ ...filtrosInput, poblacion: e.target.value })} style={inputFilter} /><button onClick={ejecutarBusqueda} style={{ background: '#2980b9', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}><Search size={16} /> Buscar</button><button onClick={limpiarBusqueda} style={{ background: '#bdc3c7', padding: '8px', borderRadius: '5px', border: 'none', cursor: 'pointer' }} title="Limpiar"><RotateCcw size={16} /></button></div>)}
                    <div className="resources-grid">
                        {(vista === 'MIS_RECURSOS' ? recursos : getRecursosFiltrados()).map((r, i) => (<div key={r.id || i} style={{
                            background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', position: 'relative',
                            display: 'flex',
                            flexDirection: 'column', borderLeft: `6px solid ${(TIPOS_JUEGOS[juegoSeleccionado] || { color: '#6D28D9' }).color}`
                        }}>{juegoSeleccionado !== 'QUESTION_SENDER' && <div style={{ position: 'absolute', top: '10px', right: '10px', background: '#f1c40f', padding: '2px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: 'bold' }}><Users size={12} /> {r.playCount || 0}</div>}<h3 style={{ margin: '0 0 5px 0' }}>{r.titulo}</h3>
                            {vista === 'MIS_RECURSOS' && r._compartido && (
                                <div style={{ alignSelf: 'flex-start', background: '#EDE7F6', color: '#5B21B6', fontSize: '0.75rem', fontWeight: 700, padding: '3px 9px', borderRadius: 10 }} title="Puedes editar el original o hacerte una copia">
                                    🤝 Compartido por {r.compartidoInfo?.[usuario.uid]?.porNombre || r.profesorNombre || 'un compañero'}
                                </div>
                            )}
                            {vista === 'MIS_RECURSOS' && !r._compartido && (r.compartidoCon || []).length > 0 && (
                                <div style={{ alignSelf: 'flex-start', background: '#E3F2FD', color: '#1565C0', fontSize: '0.75rem', fontWeight: 700, padding: '3px 9px', borderRadius: 10, cursor: 'pointer' }} onClick={() => setRecursoCompartir(r)}
                                    title={Object.values(r.compartidoInfo || {}).map(x => x.nombre).filter(Boolean).join(', ')}>
                                    🤝 Compartido con {r.compartidoCon.length}
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '5px', marginTop: '10px' }}>{juegoSeleccionado === 'QUESTION_SENDER' ? (<><button onClick={() => setQsenderAMigrar(r)} style={btnStyle('#E8F5E9', '#2E7D32')} title="Migrar a Juego"><Send size={18} /></button><button onClick={() => abrirEdicion(r)} style={btnStyle('#E3F2FD', '#1565C0')}><Pencil size={18} /></button><button onClick={() => eliminarRecurso(r.id)} style={btnStyle('#FFEBEE', '#C62828')}><Trash2 size={18} /></button></>) : (vista === 'MIS_RECURSOS' && r._compartido ? (<>
                                <button title={['THINKHOOT', 'MATHLIVE', 'OLYMPICLIVE'].includes(juegoSeleccionado) ? 'Lanzar en Vivo' : 'Jugar / Probar'}
                                    onClick={() => {
                                        if (['THINKHOOT', 'MATHLIVE', 'OLYMPICLIVE'].includes(juegoSeleccionado)) prepararJuegoEnVivo(r);
                                        else if (r.tipoJuego === 'CAZABURBUJAS' || r.tipoJuego === 'WORDLE') setRecursoParaElegirModo(r);
                                        else probarJuego(r);
                                    }}
                                    style={btnStyle('#E1BEE7', '#8E24AA')}>
                                    {['THINKHOOT', 'MATHLIVE', 'OLYMPICLIVE'].includes(juegoSeleccionado) ? <Zap size={18} /> : <Gamepad2 size={18} />}
                                </button>
                                {tienePdf(r) && <button onClick={() => setRecursoPdf(r)} style={btnStyle('#EDE7F6', '#6D28D9')} title="Ficha en PDF para los alumnos"><FileText size={18} /></button>}
                                <button onClick={() => abrirEdicion(r)} style={btnStyle('#E3F2FD', '#1565C0')} title="Editar el original (los cambios los verá también su autor)"><Pencil size={18} /></button>
                                <button onClick={() => copiarRecurso(r)} style={btnStyle('#E8F5E9', '#2E7D32')} title="Hacerme una copia propia"><Copy size={18} /></button>
                                <button onClick={() => quitarCompartido(r)} style={btnStyle('#FFEBEE', '#C62828')} title="Quitar de mis compartidos (no borra el original)"><X size={18} /></button>
                            </>) : vista === 'MIS_RECURSOS' ? (<>
                                {juegoSeleccionado === 'THINKHOOT' || juegoSeleccionado === 'MATHLIVE' || juegoSeleccionado === 'OLYMPICLIVE' ? (

                                    <button title="Lanzar en Vivo" onClick={() => prepararJuegoEnVivo(r)} style={{ ...btnStyle('#9C27B0', 'white'), fontWeight: 'bold' }}>
                                    <Zap size={18} />
                                </button>
                            ) : (
                                    <button
                                        onClick={() => {
                                            // AQUI ESTA LA CLAVE: Si es CAZABURBUJAS (da igual si es PRO o Manual), te deja elegir
                                                if (r.tipoJuego === 'CAZABURBUJAS' || r.tipoJuego === 'WORDLE') {
                                                setRecursoParaElegirModo(r);
                                            } else {
                                                probarJuego(r);
                                            }
                                        }}
                                        style={btnStyle('#E1BEE7', '#8E24AA')}
                                        title="Jugar / Probar"
                                    >
                                        <Gamepad2 size={18} />
                                    </button>
                                )}
                            {tienePdf(r) && <button onClick={() => setRecursoPdf(r)} style={btnStyle('#EDE7F6', '#6D28D9')} title="Ficha en PDF para los alumnos"><FileText size={18} /></button>}<button onClick={() => setRecursoCompartir(r)} style={btnStyle('#E0F7FA', '#00838F')} title="Compartir: enlace, código o con un compañero"><Share2 size={18} /></button><button onClick={() => mostrarCodigo(r)} style={btnStyle('#FFF3E0', '#FF9800')} title="Código de acceso"><Key size={18} /></button><button onClick={() => abrirEdicion(r)} style={btnStyle('#E3F2FD', '#1565C0')}><Pencil size={18} /></button><button onClick={() => abrirResultados(r)} style={btnStyle('#E8F5E9', '#2E7D32')}><BarChart2 size={18} /></button><button onClick={() => eliminarRecurso(r.id)} style={btnStyle('#FFEBEE', '#C62828')}><Trash2 size={18} /></button></>) : (<><button onClick={() => probarJuego(r)} style={{ ...btnStyle('#E1BEE7', '#8E24AA'), flex: 2 }}>Probar</button><button onClick={() => setRecursoInspeccionando(r)} style={btnStyle('#eee', '#333')}><Eye size={18} /></button>{tienePdf(r) && <button onClick={() => setRecursoPdf(r)} style={btnStyle('#EDE7F6', '#6D28D9')} title="Ficha en PDF para los alumnos"><FileText size={18} /></button>}<button onClick={() => copiarRecurso(r)} style={{ ...btnStyle('#27ae60', 'white'), flex: 2 }}>Copiar</button></>))}</div></div>))}
                        
                        {/* MENSAJE DE VACÍO + INSTRUCCIONES */}
                        {vista === 'MIS_RECURSOS' && recursos.length === 0 && !cargando && (
                            <div style={{ gridColumn: '1 / -1', padding: '40px', background: 'white', borderRadius: '15px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                                <FileText size={64} color="#bdc3c7" style={{ marginBottom: '20px' }} />
                                <h3 style={{ color: '#2c3e50' }}>No tienes recursos de {TIPOS_JUEGOS[juegoSeleccionado].label}</h3>
                                <p style={{ color: '#7f8c8d', marginBottom: '20px', maxWidth: '600px', margin: '0 auto 20px auto' }}>
                                    {INSTRUCCIONES_CREACION[juegoSeleccionado]}
                                </p>
                                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                                    <button onClick={iniciarCreacion} style={{ ...actionBtnStyle('#2196F3'), padding: '10px 30px' }}>Crear el Primero</button>
                                    <button onClick={() => setVista('BIBLIOTECA')} style={{ ...actionBtnStyle('#27ae60'), padding: '10px 30px' }}>Buscar en Biblioteca</button>
                                </div>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* MODALES EDITORES */}
            {/* MODALES EDITORES */}
            {mostrandoCrear && (
                <ModalOverlay onClose={() => setMostrandoCrear(false)}>
                    <h2>Nuevo {TIPOS_JUEGOS[juegoSeleccionado].label}</h2>
                    <input
                        value={datosEditor.titulo}

                        onChange={e => setDatosEditor({ ...datosEditor, titulo: e.target.value })}
                        style={inputStyle}
                        placeholder="Título"
                    />
                    <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>

                       

                        <button onClick={() => {
                            setMostrandoCrear(false);
                            if (juegoSeleccionado === 'SINTAXIS') setMostrandoEditorSintaxis(true);
                            else if (juegoSeleccionado === 'ETIQUETAS') setMostrandoEditorEtiquetas(true);
                            else setMostrandoEditorManual(true);
                        }}
                            style={{ ...actionBtnStyle('#2196F3'), flex: 1 }}
                        >
                            <Edit3 /> {juegoSeleccionado === 'ETIQUETAS' || juegoSeleccionado === 'SINTAXIS' ? 'Abrir Editor' : 'Manual'}
                        </button>
                        
                        {juegoSeleccionado !== 'QUESTION_SENDER' && juegoSeleccionado !== 'SINTAXIS' && juegoSeleccionado !== 'ETIQUETAS' && (
                            <>
                                {JUEGOS_IA[juegoSeleccionado] && (
                                    <button onClick={procesarCreacionIA} style={{ ...actionBtnStyle('#673AB7'), flex: 1 }}>
                                        <Bot /> IA
                                    </button>
                                )}

                                {/* --- AQUÍ ESTABA EL BOTÓN DE EXCEL QUE HAS BORRADO --- */}

                                <button onClick={handleOpenPicker} style={{ ...actionBtnStyle('#FFC107'), flex: 1, color: 'black' }}>
                                    Drive
                                </button>
                            </>
                        )}
                    </div>

                </ModalOverlay>
            )}

            {mostrandoCrearIA && JUEGOS_IA[juegoSeleccionado] && (
                <ModalCrearIA
                    tipo={juegoSeleccionado}
                    onClose={() => setMostrandoCrearIA(false)}
                    onGenerado={(hojas, { tema }) => {
                        setDatosEditor(p => ({ ...p, hojas, titulo: p.titulo || tema, temas: p.temas || tema }));
                        setMostrandoCrearIA(false);
                        setMostrandoEditorManual(true);
                    }}
                />
            )}

            {mostrandoEditorManual && (
                juegoSeleccionado === 'QUESTION_SENDER' ? (
                    // CASO A: SI ES QUESTION SENDER, USAMOS EL NUEVO EDITOR ESPECÍFICO
                    <EditorQuestionSender
                        datos={datosEditor}
                        setDatos={setDatosEditor}
                        onClose={() => setMostrandoEditorManual(false)}
                        onSave={guardarRecursoFinal}
                    />
                ) : (
                        // CASO B: SI ES CUALQUIER OTRO JUEGO, USAMOS EL DE SIEMPRE
                        <EditorManual
                            datos={datosEditor}
                            setDatos={setDatosEditor}
                            configJuego={TIPOS_JUEGOS[juegoSeleccionado]}
                            onClose={() => setMostrandoEditorManual(false)}
                            onSave={guardarRecursoFinal}
                            usuario={perfilProfesor || usuario}
                        />
                    )
            )}


            {mostrandoEditorPro && <EditorPro datos={datosEditor} setDatos={setDatosEditor} onClose={() => setMostrandoEditorPro(false)} onSave={guardarRecursoFinal} usuario={perfilProfesor || usuario} />}

            {mostrandoEditorBurbujasPikatron && (
                <EditorProBurbujasPikatron
                    datos={datosEditor}
                    setDatos={setDatosEditor}
                    onClose={() => setMostrandoEditorBurbujasPikatron(false)}
                    onSave={guardarRecursoFinal}
                    usuario={perfilProfesor || usuario}
                />
            )}

            {/* 👁 Ver cada pregunta en los juegos donde se puede usar (botón flotante sobre el editor) */}
            {((mostrandoEditorManual && juegoSeleccionado !== 'QUESTION_SENDER') || mostrandoEditorPro || mostrandoEditorBurbujasPikatron) && datosEditor && (
                <Suspense fallback={null}>
                    <BotonVistaJuegos recurso={datosEditor} tipoJuego={juegoSeleccionado} />
                    {/* 📥 Importar preguntas de PiKT, de otros profes o propias a la hoja que se elija */}
                    <BotonImportarPreguntas tipoJuego={juegoSeleccionado} hojas={datosEditor.hojas || []} maxHojas={mostrandoEditorManual ? 3 : 99}
                        onImportar={(destino, nombreNueva, preguntas) => setDatosEditor(prev => {
                            const hojas = [...(prev.hojas || [])];
                            if (destino === 'nueva') hojas.push({ nombreHoja: nombreNueva || `Hoja ${hojas.length + 1}`, preguntas });
                            else hojas[destino] = { ...hojas[destino], preguntas: [...(hojas[destino]?.preguntas || []), ...preguntas] };
                            return { ...prev, hojas };
                        })} />
                    {/* 🤖 Añadir más preguntas con IA (automática o pegando la respuesta de tu IA) a una hoja o a una nueva */}
                    <BotonAnadirIA tipoJuego={juegoSeleccionado} hojas={datosEditor.hojas || []} maxHojas={mostrandoEditorManual ? 3 : 99}
                        onAnadir={(destino, nombreNueva, preguntas, extraHoja) => setDatosEditor(prev => {
                            const hojas = [...(prev.hojas || [])];
                            if (destino === 'nueva') hojas.push({ nombreHoja: nombreNueva || `Hoja ${hojas.length + 1}`, preguntas, ...extraHoja });
                            else {
                                const h = hojas[destino] || {};
                                const sinFrases = !(h.frasesOcultas || []).some(Boolean);
                                hojas[destino] = { ...h, preguntas: [...(h.preguntas || []).filter(p => p && (p.pregunta || p.terminoA)), ...preguntas], ...(sinFrases ? extraHoja : {}) };
                            }
                            return { ...prev, hojas };
                        })} />
                </Suspense>
            )}

            {mostrandoEditorWordle && (
                <EditorWordle
                    datos={datosEditor}
                    setDatos={setDatosEditor}
                    onClose={() => setMostrandoEditorWordle(false)}
                    onSave={guardarRecursoFinal}
                    usuario={perfilProfesor || usuario}
                />
            )}
            {mostrandoEditorSintaxis && (
                <EditorSintaxis
                    datos={datosEditor}
                    setDatos={setDatosEditor}
                    onClose={() => setMostrandoEditorSintaxis(false)}
                    usuario={perfilProfesor || usuario}
                />
            )}

            {mostrandoEditorEtiquetas && (
                <EditorEtiquetas
                    datos={datosEditor}
                    setDatos={setDatosEditor}
                    onClose={() => setMostrandoEditorEtiquetas(false)}
                    usuario={perfilProfesor || usuario}
                />
            )}

            {mostrandoEditorLineaTiempo && (
                <EditorLineaTiempo
                    datos={datosEditor}
                    setDatos={setDatosEditor}
                    onClose={() => setMostrandoEditorLineaTiempo(false)}
                    usuario={perfilProfesor || usuario}
                />
            )}

            {mostrandoEditorListening && (
                <EditorListening
                    datos={datosEditor}
                    setDatos={setDatosEditor}
                    onClose={() => { setMostrandoEditorListening(false); cargarRecursosPropios(); }}
                    usuario={usuario}
                />
            )}

            {mostrandoEditorOlympic && (
                <EditorOlympic
                    datos={datosEditor}
                    setDatos={setDatosEditor}
                    onClose={() => setMostrandoEditorOlympic(false)}
                    onSave={guardarRecursoFinal}
                    usuario={perfilProfesor || usuario}
                />
            )}

            {mostrandoEditorOmni && (
                <EditorOmni
                    recursoInicial={recursoOmniInicial}
                    usuario={perfilProfesor || usuario}
                    onBack={() => { setMostrandoEditorOmni(false); setRecursoOmniInicial(null); }}
                />
            )}

            {mostrandoEditorVideoQuizz && (
                <EditorVideoQuizz
                    recursoInicial={recursoVQInicial}
                    usuario={perfilProfesor || usuario}
                    onBack={() => { setMostrandoEditorVideoQuizz(false); setRecursoVQInicial(null); }}
                />
            )}

            {mostrandoEditorVTE && (
                <VideoTimelineEditor onBack={() => setMostrandoEditorVTE(false)} />
            )}

            {mostrandoEditorSolarSystem && (
                <EditorSolarSystem
                    datos={datosEditor}
                    setDatos={setDatosEditor}
                    onClose={() => setMostrandoEditorSolarSystem(false)}
                    onSave={guardarRecursoFinal}
                    usuario={perfilProfesor || usuario}
                />
            )}


                        {/* MODAL AYUDA GLOBAL DASHBOARD */}
            {mostrandoAyudaDashboard && (
                <ModalOverlay onClose={() => setMostrandoAyudaDashboard(false)}>
                    <h2><Info style={{verticalAlign:'middle'}}/> ¿Qué puedo hacer aquí?</h2>
                    <ul style={{textAlign:'left', lineHeight:'1.8', color:'#555'}}>
                        <li><b>Crear Recursos:</b> Diseña juegos educativos (Pasapalabra, Quiz, etc.).</li>
                        <li><b>Biblioteca:</b> Busca y copia actividades de otros profesores.</li>
                        <li><b>Jugar en Vivo:</b> Lanza ThinkHoot para competir en clase.</li>
                        <li><b>Analizar:</b> Revisa las notas y resultados de tus alumnos.</li>
                        <li><b>Question Sender:</b> Recibe preguntas de tus estudiantes.</li>
                    </ul>
                    <button onClick={() => setMostrandoAyudaDashboard(false)} style={actionBtnStyle('#2c3e50')}>Entendido</button>
                </ModalOverlay>
            )}

            {/* OTROS MODALES */}
            {recursoResultados && <ModalOverlay onClose={() => setRecursoResultados(null)}><h2>Resultados</h2><button onClick={descargarCSV} style={{ background: '#4CAF50', color: 'white', padding: '10px', border: 'none', marginBottom: '10px' }}>Descargar CSV</button><div style={{ maxHeight: '300px', overflowY: 'auto' }}><table style={{ width: '100%' }}><thead><tr><th>Alumno</th><th>Nota</th></tr></thead><tbody>{listaResultados.map((r, i) => <tr key={i}><td>{r.jugador}</td><td>{r.aciertos || r.puntuacion}</td></tr>)}</tbody></table></div></ModalOverlay>}

            {/* --- MODAL MIGRACIÓN INTELIGENTE QUESTION SENDER --- */}
            {qSenderAMigrar && (
                <ModalMigrarQsender
                    qsRecurso={qSenderAMigrar}
                    usuario={usuario}
                    onClose={() => setQsenderAMigrar(null)}
                    onMigrateSuccess={(mensaje) => {
                        alert(mensaje);
                        setQsenderAMigrar(null);
                        cargarRecursosPropios();
                    }}
                />
            )}

            {hostGameData?.fase === 'CONFIG_HOST' && (<ModalOverlay onClose={() => setHostGameData(null)}><h2>📡 Lanzar en Vivo</h2><select value={hostGameData.hojaElegida} onChange={e => setHostGameData({ ...hostGameData, hojaElegida: e.target.value })} style={{ width: '100%', padding: '10px', marginBottom: '20px' }}>{hostGameData.hojasDisponibles.map(h => <option key={h} value={h}>{h}</option>)}</select><button onClick={confirmarLanzamientoHost} style={{ width: '100%', padding: '15px', background: '#9C27B0', color: 'white', border: 'none', borderRadius: '5px' }}>🚀 GENERAR CÓDIGO</button></ModalOverlay>)}
            {recursoPdf && <Suspense fallback={null}><ModalPdfRecurso recurso={recursoPdf} onClose={() => setRecursoPdf(null)} /></Suspense>}
            {recursoCompartir && <Suspense fallback={null}><ModalCompartirRecurso recurso={recursoCompartir} usuario={usuario} perfil={perfilProfesor}
                onClose={() => setRecursoCompartir(null)}
                onCambio={(cambios) => setRecursos(prev => prev.map(x => x.id === recursoCompartir.id ? { ...x, ...cambios } : x))} /></Suspense>}
            {recursoInspeccionando && <ModalOverlay onClose={() => setRecursoInspeccionando(null)}><h2>{recursoInspeccionando.titulo}</h2><div style={{ maxHeight: '400px', overflowY: 'auto' }}>{!(recursoInspeccionando.hojas || []).some(h => Array.isArray(h?.preguntas) && h.preguntas.length) && <p style={{ color: '#7f8c8d' }}>Este recurso no tiene preguntas para mostrar aquí (sopa, crucigrama, hoja interactiva…). Ábrelo o cópialo para verlo.</p>}{(recursoInspeccionando.hojas || []).filter(h => Array.isArray(h?.preguntas)).map((h, i) => <div key={i}><h4>{h.nombreHoja}</h4><ul>{h.preguntas.map((p, j) => <li key={j}><b>{p.letra ? `Letra ${p.letra}: ` : ''}{p.pregunta}</b> &rarr; {p.respuesta || p.correcta}</li>)}</ul></div>)}</div><button onClick={() => { copiarRecurso(recursoInspeccionando); setRecursoInspeccionando(null) }} style={actionBtnStyle('#27ae60')}>Copiar</button></ModalOverlay>}
            {mostrandoPerfil && (<UserProfile usuario={usuario} perfil={perfilProfesor} onClose={() => setMostrandoPerfil(false)} onUpdate={() => cargarPerfilProfesor()} />)}
            {/* --- MODAL SELECTOR DE JUEGO (PRO-BURBUJAS) --- */}
            {recursoParaElegirModo && (
                <ModalOverlay onClose={() => setRecursoParaElegirModo(null)}>
                    <h2 style={{ textAlign: 'center', color: '#2c3e50' }}>Elige el Modo de Juego</h2>
                    <p style={{ textAlign: 'center', color: '#666', marginBottom: '25px' }}>
                        ¿Cómo quieres ejecutar <b>{recursoParaElegirModo.titulo}</b>?
                    </p>

                    <div style={{ display: 'grid', gap: '15px' }}>
                        {recursoParaElegirModo.tipoJuego === 'CAZABURBUJAS' ? (
                            <>
                                {/* OPCIÓN 1: CAZABURBUJAS */}
                                <button
                                    onClick={() => {
                                        probarJuego({ ...recursoParaElegirModo, tipoJuego: 'CAZABURBUJAS' });
                                        setRecursoParaElegirModo(null);
                                    }}
                                    style={{
                                        padding: '15px', borderRadius: '15px', border: 'none',
                                        background: 'linear-gradient(135deg, #FF4081 0%, #C2185B 100%)',
                                        color: 'white', fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                        boxShadow: '0 4px 15px rgba(233, 30, 99, 0.3)'
                                    }}
                                >
                                    <MousePointer2 size={24} /> CazaBurbujas
                                </button>

                                {/* OPCIÓN 2: PIKATRON */}
                                <button
                                    onClick={() => {
                                        probarJuego({ ...recursoParaElegirModo, tipoJuego: 'PIKATRON' });
                                        setRecursoParaElegirModo(null);
                                    }}
                                    style={{
                                        padding: '15px', borderRadius: '15px', border: 'none',
                                        background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                                        color: 'white', fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                        boxShadow: '0 4px 15px rgba(33, 150, 243, 0.3)'
                                    }}
                                >
                                    <Rocket size={24} /> Pikatron Run
                                </button>

                                {/* OPCIÓN 3: KARTING */}
                                <button
                                    onClick={() => {
                                        probarJuego({ ...recursoParaElegirModo, tipoJuego: 'KARTINGED' });
                                        setRecursoParaElegirModo(null);
                                    }}
                                    style={{
                                        padding: '15px', borderRadius: '15px', border: 'none',
                                        background: 'linear-gradient(135deg, #FF6B00 0%, #CC4400 100%)',
                                        color: 'white', fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                        boxShadow: '0 4px 15px rgba(255, 107, 0, 0.3)'
                                    }}
                                >
                                    <Car size={24} /> Karting
                                </button>
                            </>
                        ) : (
                                <>
                                    {/* OPCIÓN 1: WORDLE (Estilo Verde) */}
                                    <button
                                        onClick={() => {
                                            probarJuego({ ...recursoParaElegirModo, tipoJuego: 'WORDLE' });
                                            setRecursoParaElegirModo(null);
                                        }}
                                        style={{
                                            padding: '15px', borderRadius: '15px', border: 'none',
                                            background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
                                            color: 'white', fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                            boxShadow: '0 4px 15px rgba(76, 175, 80, 0.3)'
                                        }}
                                    >
                                        <FileText size={24} /> Wordle
                                </button>

                                    {/* OPCIÓN 2: SOPA DE LETRAS (Estilo Naranja) */}
                                    <button
                                        onClick={() => {
                                            probarJuego({ ...recursoParaElegirModo, tipoJuego: 'SOPA' });
                                            setRecursoParaElegirModo(null);
                                        }}
                                        style={{
                                            padding: '15px', borderRadius: '15px', border: 'none',
                                            background: 'linear-gradient(135deg, #FF9800 0%, #E65100 100%)',
                                            color: 'white', fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                            boxShadow: '0 4px 15px rgba(255, 152, 0, 0.3)'
                                        }}
                                    >
                                        <SearchIcon size={24} /> Sopa de Letras
                                </button>
                                </>
                            )}
                    </div>
                </ModalOverlay>
            )}





            <input type="file" id="input-excel-oculto" accept=".xlsx" style={{ display: 'none' }} onChange={handleFileUpload} />

            {/* ── Panel admin mini-apps (solo goladen@gmail.com) ──────────── */}
            {usuario?.email === 'goladen@gmail.com' && (
                <div style={{ marginTop: 32, borderTop: '2px dashed #e2e8f0', paddingTop: 24 }}>
                    <Suspense fallback={null}><MiniAppAdmin usuario={usuario} /></Suspense>
                </div>
            )}
        </div>
    );
}

const ModalOverlay = ({ children, onClose }) => (<div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}><div style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '90%', maxWidth: '500px', position: 'relative' }}><button onClick={onClose} style={{ position: 'absolute', top: '10px', right: '10px', border: 'none', background: 'none', cursor: 'pointer' }}><X /></button>{children}</div></div>);
// ¿Se puede sacar una ficha en papel de este recurso?
const tienePdf = (r) => r.tipoJuego === 'LISTENING_RECURSO' || formatosDisponibles(r).length > 0;
const btnStyle = (bg, color) => ({ flex: 1, padding: '8px', background: bg, color: color, border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' });
const actionBtnStyle = (bg) => ({ padding: '10px 20px', background: bg, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontWeight: 'bold' });
const inputStyle = { width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', boxSizing: 'border-box', marginBottom: '10px' };
const inputFilter = { padding: '8px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '13px', width: '120px' };
const styles = { menuButton: { position: 'absolute', top: '20px', left: '20px', background: '#ecf0f1', border: '1px solid #bdc3c7', borderRadius: '8px', padding: '8px', cursor: 'pointer', zIndex: 50 }, helpButtonTop: { background: 'white', border: 'none', borderRadius: '50%', width:'40px', height:'40px', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:'0 2px 5px rgba(0,0,0,0.1)' }, menuOverlay: { position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 9999, display: 'flex', justifyContent: 'flex-start' }, menuPanel: { width: '80%', maxWidth: '300px', height: '100%', maxHeight: '100dvh', overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch', boxSizing: 'border-box', backgroundColor: 'white', boxShadow: '2px 0 10px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', animation: 'slideIn 0.3s ease-out' }, menuHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', borderBottom: '1px solid #eee' }, menuTitle: { margin: 0, color: '#2c3e50', fontSize: '1.5rem', fontWeight: 'bold' }, closeButton: { background: 'transparent', border: 'none', cursor: 'pointer' }, menuList: { listStyle: 'none', padding: '0', margin: '0', flex: 1 }, menuItem: { padding: '20px', borderBottom: '1px solid #f0f0f0', color: '#34495e', fontSize: '1.1rem', fontWeight: '500', cursor: 'pointer' }, menuFooter: { padding: '20px', textAlign: 'center', color: '#bdc3c7', fontSize: '0.8rem', borderTop: '1px solid #eee' }, menuFooterLink: { color: '#7f8c8d', cursor: 'pointer', textDecoration: 'underline' } };
const styleSheet = document.createElement("style"); styleSheet.innerText = `@keyframes slideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }`; document.head.appendChild(styleSheet);
const ResponsiveStyles = () => (
    <style>{`
        /* --- PANEL: en el ordenador aprovecha el ancho de la pantalla --- */
        .pd-panel { max-width: 1000px; box-sizing: border-box; }
        .pd-barra { margin: 60px 0 30px; padding-bottom: 15px; }
        @media (min-width: 1024px) {
            .pd-panel { max-width: 1700px; }
            .pd-panel.pd-completo { max-width: none; }
            /* la barra sube a la altura del menú ☰ */
            .pd-barra { margin: 0 0 14px 70px; padding-bottom: 8px; min-height: 48px; align-items: center; }
        }

        /* --- CONTENEDOR PRINCIPAL --- */
        .dashboard-main-container {
             padding: 20px;
             max-width: 1200px; 
             margin: 0 auto;
             font-family: Arial, sans-serif;
             min-height: 100vh;
        }

        /* --- CABECERA --- */
        .dashboard-header-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            gap: 15px;
            flex-wrap: wrap;
        }

        .action-group {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            align-items: center;
        }

        /* --- BOTONES OVALADOS (RECUPERADOS) --- */
        .header-btn {
            border: none;
            cursor: pointer;
            font-weight: bold;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
            transition: transform 0.1s;
            white-space: nowrap;
        }
        .header-btn:active { transform: scale(0.98); }

        /* --- GRID DE RECURSOS CON LÍMITE --- */
        .resources-grid {
            display: grid;
            /* Nunca más de 350px por tarjeta para que no se estiren */
            grid-template-columns: repeat(auto-fill, minmax(350px, 400px));
            gap: 20px;
            justify-content: center; /* Centra las tarjetas si hay pocas */
        }

        .btn-text { display: inline; }

        /* --- AJUSTE MÓVIL --- */
        @media (max-width: 768px) {
            .dashboard-header-row {
                flex-direction: column; 
                align-items: stretch;
            }
            .action-group {
                justify-content: space-between;
                width: 100%;
            }
            .header-btn {
                flex: 1;
                padding: 12px !important;
            }
            .btn-text { display: none; }
            .resources-grid {
                grid-template-columns: 1fr; /* Una columna en móvil */
            }
        }
    `}</style>
);
// Botón "volver" de las vistas de Trivial (dentro de Recursos PRO)
const estiloVolverTrivial = { marginBottom: 20, padding: '7px 14px', borderRadius: 8, border: '1px solid #dde', background: 'white', cursor: 'pointer', fontSize: '0.85rem', color: '#555', display: 'block' };

// Editores y juegos se cargan con lazy(): límite de Suspense propio del panel.
export default function ProfesorDashboard(props) {
    return <Suspense fallback={<CargandoChunk />}><ProfesorDashboardInterno {...props} /></Suspense>;
}
