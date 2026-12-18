import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import CargandoChunk from './CargandoChunk';
import BotonPdfRecurso from './BotonPdfRecurso';
import BuscarFichaCodigo from './BuscarFichaCodigo';
// Preguntas de 4 opciones de las herramientas como recursos por etapa y materia (detrás de los de los profes)
import { conRecursosPikt, juegoAdmitePikt } from '../bancoPreguntas/recursosPikt';
import FichaFlotante from './FichaFlotante';
import { TOUR_PLANETAS } from '../Simuladores física/sistemaSolarTour';
import { db } from '../firebase';
import { collection, query, where, getDocs, orderBy, limit, doc, getDoc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { Search, Key, Filter, Zap, Play, Home, ChevronDown, ChevronUp, Mail, Link2, Share2 } from 'lucide-react';
const GamePlayer = lazy(() => import('../GamePlayer'));
import ConAvisoEncaje from './ConAvisoEncaje';
import MisRegistros from './MisRegistros';
import { getResumenRegistros } from '../utils/registrosLocales';
import { basePublica } from '../utils/urlPublica';
import { validarNombre } from '../utils/filtroNombres';
import { tieneOperaciones, recursoConOperaciones } from '../utils/operacionesMathLive';
import useAvatarLocal from '../hooks/useAvatarLocal';
import AvatarSVG from './avatar/AvatarSVG';
import { useT } from '../i18n/LanguageContext';
import LanguageSelector from '../i18n/LanguageSelector';
import FullscreenBtn from '../MiniArcade/FullscreenBtn';
const KartingTrack = lazy(() => import('../KartingTrack'));
const RacingGame3D = lazy(() => import('../RacingGame3D'));
const AvionesGame3D = lazy(() => import('../AvionesGame3D'));
const EsquiGame3D = lazy(() => import('../EsquiGame3D'));
const ExploracionEspacial = lazy(() => import('../ExploracionEspacial'));
const PiktMatch = lazy(() => import('../piktMatch/PiktMatch'));
const ArcoGame3D = lazy(() => import('../ArcoGame3D'));
const ThinkHootGame = lazy(() => import('../ThinkHootGame'));
const PiLiveSolo = lazy(() => import('../PiLiveSolo'));
const ModalCalculoPiLive = lazy(() => import('./ModalCalculoPiLive.jsx'));
const QuizTarjetas = lazy(() => import('../tarjetas/QuizTarjetas.jsx'));
const ImprimirTarjetas = lazy(() => import('../tarjetas/ImprimirTarjetas.jsx'));
import { crearBuscador, contarJugada, alternarMeGusta, meGusta, ORDENES } from '../utils/valoracionRecursos';
const RuletaGame = lazy(() => import('../RuletaGame'));
const MathLive = lazy(() => import('../MathLive'));
const OlympicLive = lazy(() => import('../OlympicLive'));
const QuestionSenderClient = lazy(() => import('../QuestionSenderClient'));
const PikatronRun = lazy(() => import('../PikatronRun'));
const BunkerDisparo = lazy(() => import('../BunkerDisparo'));
const QuizMandos = lazy(() => import('../mandos/QuizMandos.jsx'));
const LabMicrobit = lazy(() => import('../labMicrobit/LabMicrobit.jsx'));
const JuegoCalamar = lazy(() => import('../JuegoCalamar'));
const EscapeHalloween = lazy(() => import('../EscapeHalloween'));
const MoneyBoard = lazy(() => import('../MoneyBoard'));
const EnigmicLogic = lazy(() => import('../EnigmicLogic'));
const SixSeven = lazy(() => import('../SixSeven'));
const BingoCantor = lazy(() => import('../bingo/BingoCantor.jsx'));
const VaniLa = lazy(() => import('../vanila/VaniLa'));
const OvniAbduccion = lazy(() => import('../OvniAbduccion'));
const SimuladorConduccion = lazy(() => import('../conduccion/SimuladorConduccion'));
const InvasoresArcade = lazy(() => import('../invasores/InvasoresArcade'));
const Visor3D = lazy(() => import('../Visor3D'));
const Aula3D = lazy(() => import('../cole3d/Aula3D')); // portada conjunta: Visor 3D + Mi cole 3D + Diseña tu objeto
const Esculpir3D = lazy(() => import('../Esculpir3D'));
const ComicCreator = lazy(() => import('../comic/ComicCreator'));
const CentroPdf = lazy(() => import('../centroPdf/CentroPdf'));
const PruebasOficiales = lazy(() => import('../pruebasOficiales/PruebasOficiales'));
const BuscadorGlobal = lazy(() => import('./BuscadorGlobal'));
const TextWordleGame = lazy(() => import('../TextWordleGame'));
const MathWordleGame = lazy(() => import('../MathWordleGame'));
const SopaDeLetrasGame = lazy(() => import('../SopaDeLetrasGame'));
const Ahorcado = lazy(() => import('../Ahorcado'));
const LenguaApp = lazy(() => import('../lengua/LenguaApp'));
const PatioJuegos = lazy(() => import('../patio/PatioJuegos'));
const Listening = lazy(() => import('../ListeningGame'));
const Geometrix = lazy(() => import('../Geometrix'));
const Trigonometria = lazy(() => import('../trigonometria/Trigonometria'));
const Derivadas = lazy(() => import('../derivadas/Derivadas'));
const PAU = lazy(() => import('../pau/PAU'));
const CalculoMental = lazy(() => import('../CalculoMental'));
const CalculoDinero = lazy(() => import('../CalculoDinero'));
const Fracciones = lazy(() => import('../Fracciones'));
const Ecuaciones = lazy(() => import('../Ecuaciones'));
const EcuacionSistemas = lazy(() => import('../EcuacionSistemas'));
const PotenciasRaices = lazy(() => import('../PotenciasRaices'));
const UsoCalculadora = lazy(() => import('../calculadora/UsoCalculadora'));
const PizarrasVerticales = lazy(() => import('../pizarrasVerticales/PizarrasVerticales'));
import BotonCalculadora from '../calculadora/BotonCalculadora';
const Funciones = lazy(() => import('../Funciones'));
const GeometriaAnalitica = lazy(() => import('../Funciones2'));
const PerimetroArea = lazy(() => import('../PerimetroArea'));
const Visor3dPoliedrosEuler = lazy(() => import('../Visor3dPoliedrosEuler'));
const GranjaInteractiva = lazy(() => import('../GranjaInteractiva'));
const ContabilidadSuper = lazy(() => import('../situaciones/ContabilidadSuper'));
const EmpresaSolar = lazy(() => import('../situaciones/empresaSolar/EmpresaSolar'));
const Plataformas = lazy(() => import('../Plataformas2'));
const StoryCubes = lazy(() => import('../StoryCubes'));
const FutbolQuizz = lazy(() => import('../FutbolQuizz'));
const PuzzleImagenes = lazy(() => import('../PuzzleImagenes'));
import UserProfile from './UserProfile';
const MansionPitagoricaGame = lazy(() => import('../MansionPitagoricaGame'));
const ArkadeHub = lazy(() => import('../MiniArcade/ArkadeHub'));

const EtiquetaMe = lazy(() => import('../EtiquetaMe'));
const LineaTiempoGame = lazy(() => import('../LineaTiempoGame'));
const ListeningRecursoGame = lazy(() => import('../ListeningRecursoGame'));
// Centro de fichas imprimibles de Math World (ruta /fichas)
const FichasMathWorld = lazy(() => import('../FichasMathWorld'));
// Centros de fichas de materias (rutas /fichas/biologia, /fichas/geografia, /fichas/sintaxis, /fichas/musica)
const FichasMaterias = lazy(() => import('../FichasMaterias'));
// Misterios y pasatiempos (Centro PDF → Fichas → Lógica). Enlace público /fichas/pasatiempos?ficha=ID
const FichasPasatiempos = lazy(() => import('../FichasPasatiempos'));
// Icono de Math World en Herramientas: símbolo π (SVG en línea, igual en todos los dispositivos)
const ICONO_PI = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#009688"/><text x="32" y="48" font-family="Georgia, \'Times New Roman\', serif" font-size="48" font-weight="700" fill="#ffffff" text-anchor="middle">π</text></svg>')}`;
// Materia de la vista por materias → centro de fichas (MATEMATICAS abre el de Math World)
const FICHAS_DE_MATERIA = {
    MATEMATICAS: { materia: null, titulo: 'Fichas de matemáticas', color: '#7b1fa2', emoji: '📚' },
    LENGUA: { materia: 'sintaxis', ruta: 'lengua', titulo: 'Fichas de lengua', color: '#7B1FA2', emoji: '📖' }, // sintaxis, ortografía, morfología y léxico
    GEO_HISTORIA: [
        { materia: 'geografia', titulo: 'Fichas de geografía', color: '#0d9488', emoji: '🌍' },
        { materia: 'historia', titulo: 'Fichas de historia', color: '#92400e', emoji: '🏛️' }, // imperios y personajes históricos
    ],
    BIOLOGIA: { materia: 'biologia', titulo: 'Fichas de biología', color: '#2E7D32', emoji: '🔬' },
    MUSICA: { materia: 'musica', titulo: 'Fichas de música', color: '#5E35B1', emoji: '🎵' },
    // Idiomas tiene dos centros (array): inglés (tiempos, irregular verbs, banco ESO) y francés (conjugaison, vocabulaire, syntaxe, banco)
    IDIOMAS: [
        { materia: 'ingles', titulo: 'Fichas de inglés', color: '#1565C0', emoji: '🇬🇧' },
        { materia: 'frances', titulo: 'Fichas de francés', color: '#1e3a8a', emoji: '🇫🇷' },
    ],
};
const MATERIA_DE_FICHAS = { sintaxis: 'LENGUA', geografia: 'GEO_HISTORIA', biologia: 'BIOLOGIA', musica: 'MUSICA', ingles: 'IDIOMAS', frances: 'IDIOMAS', historia: 'GEO_HISTORIA' };
// /fichas/lengua es el centro de Lengua (clave interna «sintaxis»)
const ALIAS_FICHAS = { lengua: 'sintaxis' };
const OmninteractiveApp = lazy(() => import('../OmninteractiveApp'));
const OcaMatematicaDirect = lazy(() => import('../OcaMatematica'));
const DominoMatematicoDirect = lazy(() => import('../dominofracciones'));
const VideoQuizzApp = lazy(() => import('../VideoQuizzApp'));
const FuncionesEjecutivas = lazy(() => import('../FuncionesEjecutivas'));
const IrregularVerbsTest = lazy(() => import('../IrregularVerbsTest'));
const LenguaSignos = lazy(() => import('../LenguaSignos'));
const MusicApp = lazy(() => import('../MusicApp'));
const GeografiaApp = lazy(() => import('./GeografiaApp'));
const ImperiosGame = lazy(() => import('./ImperiosGame'));
const ComunidadesPublico = lazy(() => import('./ComunidadesPublico'));
const QuienEsQuien = lazy(() => import('../QuienEsQuien'));
const QuienEsQuienHistorico = lazy(() => import('../QuienEsQuienHistorico'));
const BiologiaApp = lazy(() => import('./BiologiaApp'));
const HerramientasClase = lazy(() => import('../GestionAula'));
const PizarraApp = lazy(() => import('../GestionAula').then(m => ({ default: m.PizarraApp })));
const QuizManos = lazy(() => import('../manos/QuizManos.jsx'));
const AvatarCuerpo = lazy(() => import('../cuerpo/AvatarCuerpo.jsx'));
const Orientacion = lazy(() => import('../orientacion/Orientacion.jsx'));
const PhishingQuiz = lazy(() => import('../phishing/PhishingQuiz.jsx'));
const CorrectorExamenes = lazy(() => import('../corrector/CorrectorExamenes.jsx'));
const RetoSemana = lazy(() => import('../retoSemana/RetoSemana.jsx'));
const DinamicasAula = lazy(() => import('../dinamicasAula/DinamicasAula.jsx'));
const SemaforoAlumno = lazy(() => import('../dinamicasAula/SemaforoLive.jsx'));
const AlgebraApp = lazy(() => import('../Algebra'));
const VistasDidricas = lazy(() => import('../VistasDidricas'));
const PlasticaHub = lazy(() => import('../plastica/PlasticaHub'));
const MiniAppCreator = lazy(() => import('./MiniAppCreator'));
const EstadisticaApp = lazy(() => import('../Estadistica'));
const SimuladorColisiones = lazy(() => import('../Simuladores física/SimuladorColisiones'));
const SimuladorPlanoInclinado = lazy(() => import('../Simuladores física/SimuladorPlanoInclinado'));
const SimuladorTiroParabolico = lazy(() => import('../Simuladores física/SimuladorTiroParabolico'));
const SimuladorCaidaLibre = lazy(() => import('../Simuladores física/SimuladorCaidaLibre'));
const ProblemasSimulador = lazy(() => import('../ecuaciones/ProblemasSimulador'));
const FichaSimulador = lazy(() => import('../ecuaciones/FichaSimulador'));
const BancoProblemasFisica = lazy(() => import('../ecuaciones/BancoProblemasFisica'));
const CambioUnidades = lazy(() => import('../unidades/CambioUnidades'));
const MensekiGame = lazy(() => import('./MathWorld/Menseki/MensekiGame'));
const SimuladorPendulo = lazy(() => import('../Simuladores física/SimuladorPendulo'));
const SimuladorLeyDeOhm = lazy(() => import('../Simuladores física/SimuladorLeyDeOhm'));
const EnlaceMoleculas = lazy(() => import('../Simuladores física/EnlaceMoleculas'));
const AjustesReacciones = lazy(() => import('../Simuladores física/AjustesReacciones'));
const CaidaEscalada = lazy(() => import('../Simuladores física/CaidaEscalada'));
const SimuladorAtomos = lazy(() => import('../Simuladores física/SimuladorAtomos'));
const GayLusac = lazy(() => import('../Simuladores física/GayLusac'));
const SimuladorEclipse = lazy(() => import('../Simuladores física/SimuladorEclipse'));
const LaboratorioExperimentos = lazy(() => import('../laboratorio/LaboratorioExperimentos'));
const SimuladorSistemaSolar = lazy(() => import('../Simuladores física/SimuladorSistemaSolar'));
const Precipitaciones = lazy(() => import('../Simuladores física/Precipitaciones'));
const RetosApp = lazy(() => import('../Retos'));
import ModalElegirHerramienta, { herramientaPorId } from './ModalElegirHerramienta';
import ModalCompartirReto from './ModalCompartirReto';
import ModalRetoRecurso, { JUEGOS_RECURSO } from './ModalRetoRecurso';
const SimuladorDados = lazy(() => import('../Probabilidad'));
const TrivialGame = lazy(() => import('../Trivial'));
const ExpresionArtEscri = lazy(() => import('../ExpresionArtEscri'));
const MetodoOAOA = lazy(() => import('../MetodoOAOA'));
const JuegoFeriaOAOA = lazy(() => import('../FeriaMates'));
const JuegoDivisibilidad = lazy(() => import('../Divisibilidad'));
const DueloPiratas = lazy(() => import('../DueloPiratas'));
const DueloPiratasRecurso = lazy(() => import('../DueloPiratasRecurso'));
const BlocklyEditor = lazy(() => import('../BlocklyEditor'));
const ProgramacionRobotica = lazy(() => import('../ProgramacionRobotica'));
import imgPiContento from '../assets/Pi-contento.png';
import imgVaniLa from '../assets/icono_vanila.svg';
import imgSixSeven from '../assets/icono_sixseven.svg';
import imgVolante from '../assets/volante.svg';
import imgPasapalabra from '../assets/icono_pasapal.png'; // Revisa si es .png o .jpg
import imgBurbujas from '../assets/icono_burbujas.png';
import imgPikatron from '../assets/icono_pikatron.png';
import imgPikatron2 from '../assets/iconoPikatron2.png';
import imgEtiquetas from '../assets/icono_etiquetas.png';
import imgAparejados from '../assets/icono_aparejados.png';
import imgRuleta from '../assets/icono_ruleta.png';
import imgWordle from '../assets/icono_wordle.png';
import imgMathle from '../assets/icono_mathle.png';
import imgPilive from '../assets/icono_pilive.png';
import imgSopa from '../assets/icono_sopa.png';
import imgOlympic from '../assets/icono_olympic.png';
import NuevoBadge from './NuevoBadge';


// ─── SOLAR SYSTEM APP ────────────────────────────────────────────────────────

const SS_BG = 'linear-gradient(135deg, #080818 0%, #0c1530 60%, #080818 100%)';

// Paradas del tour (mismas que el simulador de Física; incluye Marte)
const SS_PLANETAS = TOUR_PLANETAS;

const SS_LINKS = [
    { emoji: '🚀', titulo: 'NASA Solar System', desc: 'Exploración oficial de la NASA', url: 'https://solarsystem.nasa.gov/', bg: '#1e3a5f' },
    { emoji: '🌍', titulo: 'Solar System Scope', desc: 'Simulador 3D interactivo online', url: 'https://www.solarsystemscope.com/', bg: '#1a3a2a' },
    { emoji: '🔭', titulo: 'Stellarium Web', desc: 'Planetario virtual gratuito', url: 'https://stellarium-web.org/', bg: '#2a1a3a' },
    { emoji: '👁️', titulo: 'NASA Eyes', desc: 'Visualizador 3D de misiones NASA', url: 'https://eyes.nasa.gov/apps/solar-system/', bg: '#3a1a1a' },
    { emoji: '🪐', titulo: 'Universe Sandbox', desc: 'Simulador de física espacial', url: 'https://universesandbox.com/', bg: '#1a2a3a' },
    { emoji: '📡', titulo: 'Space.com', desc: 'Noticias y ciencia espacial', url: 'https://www.space.com/', bg: '#2a2a1a' },
];

function SsSection({ titulo, children }) {
    return (
        <div style={{ marginBottom: 24 }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1rem', fontWeight: 700, color: '#CBD5E1' }}>{titulo}</h3>
            <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: 16 }}>
                {children}
            </div>
        </div>
    );
}

export function SolarSystemViewer({ onExit, recursoConfig }) {
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    const [pantalla, setPantalla] = React.useState('intro');
    const [toursBuscados, setToursBuscados] = React.useState(null);
    const [buscandoTours, setBuscandoTours] = React.useState(false);
    const [localShare, setLocalShare] = React.useState(null);
    // config del tour que se está reproduciendo (null = tour por defecto)
    const [tourActual, setTourActual] = React.useState(null);

    const [seleccion, setSeleccion] = React.useState(() => {
        if (recursoConfig?.planetas) {
            const map = {};
            recursoConfig.planetas.forEach(p => { map[p.nombre] = { activo: p.activo ?? true, texto: p.texto || '' }; });
            return map;
        }
        return Object.fromEntries(SS_PLANETAS.map(p => [p.id, { activo: true, texto: p.texto }]));
    });
    const [musica, setMusica] = React.useState(recursoConfig?.musicaUrl || 'https://www.youtube.com/watch?v=7GlsxNI4LVI');
    const [duracion, setDuracion] = React.useState(recursoConfig?.duracionEscena || 8);
    const [compActiva, setCompActiva] = React.useState(recursoConfig?.comparativa?.activa ?? true);
    const [compTexto, setCompTexto] = React.useState(recursoConfig?.comparativa?.texto || '');
    const [compDuracion, setCompDuracion] = React.useState(recursoConfig?.comparativa?.duracion || 14);

    React.useEffect(() => {
        if (recursoConfig) {
            lanzarPersonalizadoConConfig(recursoConfig);
        }
    }, []);

    React.useEffect(() => {
        if (pantalla !== 'playing') return;
        if (isMobile && document.documentElement.requestFullscreen)
            document.documentElement.requestFullscreen().catch(() => {});
        return () => {
            if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
        };
    }, [pantalla]);

    const lanzarPersonalizadoConConfig = (config) => {
        setTourActual(config);
        setPantalla('playing');
    };

    const lanzarDefault = () => {
        setTourActual(null);
        setPantalla('playing');
    };

    const lanzarPersonalizado = () => {
        const planetas = SS_PLANETAS
            .filter(p => seleccion[p.id]?.activo)
            .map(p => ({ nombre: p.id, texto: seleccion[p.id]?.texto || '' }));
        if (!planetas.length) return;
        setTourActual({
            planetas,
            musicaUrl: musica,
            duracionEscena: duracion,
            comparativa: { activa: compActiva, texto: compTexto, duracion: compDuracion },
        });
        setPantalla('playing');
    };

    const salirDelTour = () => setPantalla('outro');

    const togglePlaneta = id => setSeleccion(prev => ({ ...prev, [id]: { ...prev[id], activo: !prev[id].activo } }));
    const setTexto = (id, texto) => setSeleccion(prev => ({ ...prev, [id]: { ...prev[id], texto } }));
    const nActivos = SS_PLANETAS.filter(p => seleccion[p.id]?.activo).length;

    const buscarTours = async () => {
        if (toursBuscados !== null) { setPantalla('buscar'); return; }
        setBuscandoTours(true);
        try {
            const q = query(collection(db, 'resources'), where('tipoJuego', '==', 'SOLAR_SYSTEM'));
            const snap = await getDocs(q);
            const docs = snap.docs
                .map(d => ({ id: d.id, ...d.data() }))
                .filter(r => !r.isPrivate);
            setToursBuscados(docs);
        } catch (e) { console.error(e); setToursBuscados([]); }
        setBuscandoTours(false);
        setPantalla('buscar');
    };

    const lanzarTourGuardado = (r) => {
        if (r.tourConfig) {
            lanzarPersonalizadoConConfig(r.tourConfig);
        } else {
            lanzarDefault();
        }
    };

    const abrirShareModal = (url) => {
        if (navigator.share) {
            navigator.share({ title: 'Sistema Solar Interactivo', url }).catch(() => setLocalShare(url));
        } else {
            setLocalShare(url);
        }
    };

    const compartirConfig = () => {
        const planetas = Object.entries(seleccion).map(([nombre, v]) => ({ nombre, texto: v.texto || '', activo: v.activo ?? true }));
        const config = { planetas, musicaUrl: musica, duracionEscena: duracion, comparativa: { activa: compActiva, texto: compTexto, duracion: compDuracion } };
        const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(config))));
        const url = `${basePublica()}?juego=solar_system&tourconfig=${encoded}`;
        abrirShareModal(url);
    };

    // ── INTRO ─────────────────────────────────────────────────────────────────
    if (pantalla === 'intro') return (
        <>
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: SS_BG, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white', overflow: 'auto', padding: '24px 16px' }}>
            <button onClick={onExit} style={{ position: 'absolute', top: 16, left: 16, background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontWeight: 'bold' }}>✕ Cerrar</button>
            <div style={{ maxWidth: 560, width: '100%', textAlign: 'center' }}>
                <div style={{ fontSize: 72, marginBottom: 8 }}>🌌</div>
                <h1 style={{ fontSize: 'clamp(1.6rem,4vw,2.4rem)', fontWeight: 800, margin: '0 0 12px', background: 'linear-gradient(90deg,#FCD34D,#3B82F6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Sistema Solar Interactivo
                </h1>
                <p style={{ fontSize: '1.05rem', color: '#94A3B8', marginBottom: 32, lineHeight: 1.6 }}>
                    Explora el sistema solar con un tour guiado, narración por voz y escenas comparativas de tamaño
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 36, textAlign: 'left' }}>
                    {[['🔭','Tour guiado con cámara orbital'],['🗣️','Narración por voz en cada planeta'],['📏','Escena comparativa de tamaños reales'],['🎵','Música de fondo personalizable']].map(([icon, txt], i) => (
                        <div key={i} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: 14, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                            <span style={{ fontSize: 22 }}>{icon}</span>
                            <span style={{ fontSize: '0.85rem', color: '#CBD5E1', lineHeight: 1.4 }}>{txt}</span>
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button onClick={lanzarDefault} style={{ padding: '14px 28px', background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: 'white', border: 'none', borderRadius: 12, cursor: 'pointer', fontWeight: 700, fontSize: '1rem', boxShadow: '0 4px 20px rgba(59,130,246,0.4)' }}>
                        🚀 Explorar ahora
                    </button>
                    <button onClick={buscarTours} disabled={buscandoTours} style={{ padding: '14px 28px', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 12, cursor: 'pointer', fontWeight: 700, fontSize: '1rem' }}>
                        {buscandoTours ? '⏳ Buscando...' : '🔍 Buscar un tour'}
                    </button>
                    <button onClick={compartirConfig} style={{ padding: '14px 28px', background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 12, cursor: 'pointer', fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                        🔗 Compartir tour
                    </button>
                </div>
            </div>
        </div>
        {localShare && <ShareModal url={localShare} titulo="Sistema Solar" onClose={() => setLocalShare(null)} />}
        </>
    );

    // ── BUSCAR TOUR ───────────────────────────────────────────────────────────
    if (pantalla === 'buscar') return (
        <>
        <div style={{ position:'fixed', inset:0, zIndex:9999, background:SS_BG, color:'white', overflowY:'auto' }}>
            <div style={{ maxWidth:700, margin:'0 auto', padding:'24px 16px 80px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:28 }}>
                    <button onClick={() => setPantalla('intro')} style={{ background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.2)', color:'white', borderRadius:8, padding:'8px 14px', cursor:'pointer', fontWeight:'bold' }}>← Volver</button>
                    <h2 style={{ margin:0, fontSize:'1.4rem', fontWeight:800 }}>🔍 Tours guardados por profesores</h2>
                </div>

                {buscandoTours && (
                    <div style={{ textAlign:'center', padding:60, color:'#94A3B8', fontSize:'1.1rem' }}>⏳ Cargando tours...</div>
                )}

                {!buscandoTours && toursBuscados?.length === 0 && (
                    <div style={{ textAlign:'center', padding:60, color:'#94A3B8' }}>
                        <div style={{ fontSize:48, marginBottom:12 }}>🪐</div>
                        <p>Todavía no hay tours publicados por profesores.</p>
                        <p style={{ fontSize:'0.9rem' }}>Los profesores pueden crear y publicar tours desde el Panel Docente.</p>
                    </div>
                )}

                {!buscandoTours && toursBuscados?.length > 0 && (
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:16 }}>
                        {toursBuscados.map(r => {
                            const planetas = r.tourConfig?.planetas?.filter(p => p.activo) || [];
                            return (
                                <div key={r.id} style={{ background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.12)', borderRadius:16, padding:20, display:'flex', flexDirection:'column', gap:12 }}>
                                    <div>
                                        <div style={{ fontWeight:700, fontSize:'1.05rem', marginBottom:4 }}>{r.titulo || 'Tour sin título'}</div>
                                        {r.profesorNombre && <div style={{ fontSize:'0.8rem', color:'#94A3B8' }}>por {r.profesorNombre}</div>}
                                        {r.temas && <div style={{ fontSize:'0.8rem', color:'#64748B', marginTop:2 }}>{r.temas}</div>}
                                    </div>
                                    {planetas.length > 0 && (
                                        <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                                            {planetas.map(p => (
                                                <span key={p.nombre} style={{ background:'rgba(59,130,246,0.2)', border:'1px solid rgba(59,130,246,0.3)', borderRadius:20, padding:'2px 10px', fontSize:'0.78rem' }}>
                                                    {p.nombre}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    <div style={{ display:'flex', gap:8, marginTop:'auto' }}>
                                        <button
                                            onClick={() => lanzarTourGuardado(r)}
                                            style={{ flex:1, padding:'10px', background:'linear-gradient(135deg,#3B82F6,#2563EB)', color:'white', border:'none', borderRadius:10, cursor:'pointer', fontWeight:700, fontSize:'0.9rem' }}
                                        >
                                            🚀 Lanzar tour
                                        </button>
                                        {r.tourConfig && (
                                            <button
                                                onClick={() => {
                                                    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(r.tourConfig))));
                                                    const url = `${basePublica()}?juego=solar_system&tourconfig=${encoded}`;
                                                    abrirShareModal(url);
                                                }}
                                                title="Compartir este tour"
                                                style={{ padding:'10px 14px', background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.2)', color:'white', borderRadius:10, cursor:'pointer', fontSize:'1rem' }}
                                            >
                                                🔗
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
        {localShare && <ShareModal url={localShare} titulo="Sistema Solar" onClose={() => setLocalShare(null)} />}
        </>
    );

    // ── CONFIG ────────────────────────────────────────────────────────────────
    if (pantalla === 'config') return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: SS_BG, color: 'white', overflowY: 'auto' }}>
            <div style={{ maxWidth: 680, margin: '0 auto', padding: '24px 16px 100px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
                    <button onClick={() => setPantalla('intro')} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' }}>← Volver</button>
                    <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>⚙️ Personalizar el Tour</h2>
                </div>

                <SsSection titulo="🎵 Música de fondo">
                    <label style={{ fontSize: '0.82rem', color: '#94A3B8', display: 'block', marginBottom: 6 }}>URL de YouTube o enlace directo a audio (MP3, OGG…)</label>
                    <input value={musica} onChange={e => setMusica(e.target.value)} placeholder="https://www.youtube.com/watch?v=..."
                        style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.07)', color: 'white', fontSize: '0.9rem', boxSizing: 'border-box' }} />
                </SsSection>

                <SsSection titulo="⏱️ Duración por planeta">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <input type="range" min={4} max={20} value={duracion} onChange={e => setDuracion(+e.target.value)} style={{ flex: 1, accentColor: '#3B82F6' }} />
                        <span style={{ minWidth: 50, textAlign: 'center', fontWeight: 700, fontSize: '1.1rem', color: '#FCD34D' }}>{duracion}s</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '6px 0 0' }}>Tiempo de rotación orbital en torno a cada planeta</p>
                </SsSection>

                <SsSection titulo={`🪐 Planetas del tour (${nActivos} seleccionados)`}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {SS_PLANETAS.map(p => {
                            const act = !!seleccion[p.id]?.activo;
                            return (
                                <div key={p.id} style={{ background: act ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${act ? 'rgba(59,130,246,0.4)' : 'rgba(255,255,255,0.08)'}`, borderRadius: 10, overflow: 'hidden' }}>
                                    <div onClick={() => togglePlaneta(p.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', cursor: 'pointer' }}>
                                        <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${act ? '#3B82F6' : 'rgba(255,255,255,0.3)'}`, background: act ? '#3B82F6' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
                                            {act && <span style={{ fontSize: 13, color: 'white' }}>✓</span>}
                                        </div>
                                        <span style={{ fontSize: 20 }}>{p.emoji}</span>
                                        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{p.id === 'Jupiter' ? 'Júpiter' : p.id}</span>
                                    </div>
                                    {act && (
                                        <div style={{ padding: '0 14px 12px' }}>
                                            <textarea value={seleccion[p.id]?.texto || ''} onChange={e => setTexto(p.id, e.target.value)}
                                                rows={3} placeholder="Texto de narración para este planeta..."
                                                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(0,0,0,0.3)', color: 'white', fontSize: '0.85rem', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }} />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </SsSection>

                <SsSection titulo="📏 Escena comparativa de tamaños">
                    <div onClick={() => setCompActiva(!compActiva)} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: compActiva ? 14 : 0, cursor: 'pointer' }}>
                        <div style={{ width: 44, height: 24, borderRadius: 12, background: compActiva ? '#3B82F6' : 'rgba(255,255,255,0.2)', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
                            <div style={{ position: 'absolute', top: 2, left: compActiva ? 22 : 2, width: 20, height: 20, borderRadius: '50%', background: 'white', transition: 'left 0.2s' }} />
                        </div>
                        <span style={{ fontSize: '0.9rem', color: compActiva ? 'white' : '#64748B' }}>
                            {compActiva ? 'Activa — aparece al final del tour' : 'Desactivada'}
                        </span>
                    </div>
                    {compActiva && (<>
                        <textarea value={compTexto} onChange={e => setCompTexto(e.target.value)} rows={3}
                            placeholder="Narración personalizada (vacío = generada automáticamente)..."
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(0,0,0,0.3)', color: 'white', fontSize: '0.85rem', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit', marginBottom: 12 }} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                            <span style={{ fontSize: '0.85rem', color: '#94A3B8', whiteSpace: 'nowrap' }}>Duración:</span>
                            <input type="range" min={6} max={30} value={compDuracion} onChange={e => setCompDuracion(+e.target.value)} style={{ flex: 1, accentColor: '#F59E0B' }} />
                            <span style={{ minWidth: 50, textAlign: 'center', fontWeight: 700, color: '#FCD34D' }}>{compDuracion}s</span>
                        </div>
                    </>)}
                </SsSection>

                <div style={{ position: 'sticky', bottom: 0, padding: '12px 0 4px', background: 'linear-gradient(to top,#080818 75%,transparent)' }}>
                    <button onClick={lanzarPersonalizado} disabled={nActivos === 0}
                        style={{ width: '100%', padding: 15, background: nActivos > 0 ? 'linear-gradient(135deg,#3B82F6,#2563EB)' : 'rgba(255,255,255,0.1)', color: nActivos > 0 ? 'white' : '#64748B', border: 'none', borderRadius: 12, cursor: nActivos > 0 ? 'pointer' : 'not-allowed', fontWeight: 700, fontSize: '1rem', boxShadow: nActivos > 0 ? '0 4px 20px rgba(59,130,246,0.4)' : 'none', transition: 'all 0.2s' }}>
                        {nActivos > 0 ? `🚀 Iniciar tour (${nActivos} planetas)` : 'Selecciona al menos un planeta'}
                    </button>
                </div>
            </div>
        </div>
    );

    // ── PLAYING ───────────────────────────────────────────────────────────────
    // Mismo simulador que Física y Química (three.js), abierto en la pestaña del tour
    if (pantalla === 'playing') return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#03040a' }}>
            <Suspense fallback={<CargandoChunk />}>
                <SimuladorSistemaSolar vistaInicial="tour" tourConfig={tourActual} autoTour onExit={salirDelTour} />
            </Suspense>
        </div>
    );

    // ── OUTRO ─────────────────────────────────────────────────────────────────
    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: SS_BG, color: 'white', overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 16px 48px' }}>
            <div style={{ maxWidth: 640, width: '100%', textAlign: 'center' }}>
                <div style={{ fontSize: 64, marginBottom: 12 }}>🎉</div>
                <h2 style={{ fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 800, margin: '0 0 8px' }}>¡Exploración completada!</h2>
                <p style={{ color: '#94A3B8', marginBottom: 32, fontSize: '1rem' }}>Continúa descubriendo el universo con estos recursos</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(175px,1fr))', gap: 12, marginBottom: 36, textAlign: 'left' }}>
                    {SS_LINKS.map((l, i) => (
                        <a key={i} href={l.url} target="_blank" rel="noopener noreferrer"
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                            style={{ background: l.bg, border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '16px 14px', textDecoration: 'none', color: 'white', display: 'flex', flexDirection: 'column', gap: 6, transition: 'transform 0.15s' }}>
                            <span style={{ fontSize: 28 }}>{l.emoji}</span>
                            <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{l.titulo}</span>
                            <span style={{ fontSize: '0.78rem', color: '#94A3B8', lineHeight: 1.3 }}>{l.desc}</span>
                        </a>
                    ))}
                </div>
                <button onClick={onExit} style={{ padding: '14px 32px', background: 'linear-gradient(135deg,#3B82F6,#2563EB)', color: 'white', border: 'none', borderRadius: 12, cursor: 'pointer', fontWeight: 700, fontSize: '1rem', boxShadow: '0 4px 20px rgba(59,130,246,0.4)' }}>
                    🏠 Volver a herramientas
                </button>
            </div>
        </div>
    );
}

// --- CONFIGURACIÓN DE APLICACIONES Y COLORES ---
export const APPS = [
    { id: 'PASAPALABRA', name: 'Pasapalabra', desc: 'Adivina la palabra con cada letra del abecedario.', color: '#0A0E45', img: imgPasapalabra, shareable: true },
    { id: 'CAZABURBUJAS', name: 'Burbujas', desc: 'Explota la burbuja con la respuesta correcta.', color: '#de896e', img: imgBurbujas, shareable: true },
    { id: 'PIKATRON', name: 'Pikatron', desc: 'Juego tipo runner con preguntas.', color: '#2196F3', img: imgPikatron, shareable: true },
    {
        id: 'PIKATRON_2',
        name: 'Pikatron_2',
        desc: 'Salta y corre, acierta. Por plataformas',
        color: '#2196F3',
        img: imgPikatron2,
        isSpecial: false,
        shareable: true
    },
    {
        id: 'ENIGMIC',
        name: 'Enigmic',
        isHerramienta: true,
        desc: 'Acertijos de lógica tipo Einstein en inglés, francés, catalán y español.',
        color: '#7c3aed',
        emoji: '🕵️',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/enigmic`
    },
    {
        id: 'MONEYBOARD',
        name: 'Money Board',
        desc: 'Tablero de categorías por equipos, estilo concurso.',
        color: '#2563eb',
        emoji: '💰',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/moneyboard`
    },
    {
        id: 'CALAMAR',
        name: 'Calamar',
        desc: 'Luz roja · luz verde: avanza acertando preguntas.',
        color: '#e6317f',
        emoji: '🦑',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/calamar`
    },
    {
        // Patio de Juegos (Primaria): mates, lengua, ciencias naturales y geografía e historia + fichas PDF
        id: 'PATIO_JUEGOS',
        name: 'Patio de Juegos',
        desc: 'Primaria 1º-6º: mates, lengua, naturales, geo e historia. Juegos para la clase y fichas PDF.',
        color: '#8e5cff',
        emoji: '🛝',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/patio`
    },
    {
        id: 'ESCAPE_HALLOWEEN',
        name: 'Escape Room',
        desc: '🎃 Halloween o 🎄 Navidad: toda la clase coopera para escapar (también con salas de juegos).',
        color: '#ff8c1a',
        emoji: [11, 0].includes(new Date().getMonth()) ? '🎄' : '🎃',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/escaperoom`
    },
    {
        // Sale en la cuadrícula de juegos y también en Math World (alsoMath)
        id: 'SIXSEVEN',
        name: 'Six Seven',
        desc: 'Cálculo mental neón alrededor del 67: Speed Run, Target 67 y Neon Grid.',
        color: '#FF007F',
        emoji: '🔢',
        img: imgSixSeven,
        isSpecial: true,
        alsoMath: true,
        shareable: true,
        shareUrl: `${window.location.origin}/sixseven`
    },
    {
        id: 'CONDUCCION',
        name: 'Simulador de conducción',
        desc: 'Educación vial: señales, test teórico tipo DGT (coche y moto) y conducción 3D en coche o en moto por la ciudad (también con gafas VR).',
        color: '#fb8c00',
        emoji: '🛞',
        img: imgVolante,
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/conducir`
    },
    {
        id: 'OVNI',
        name: 'Ovni Abducción',
        desc: 'Pilota un ovni sobre la granja y abduce los animales cuya palabra es de la categoría pedida.',
        color: '#22d3ee',
        emoji: '🛸',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/ovni`
    },
    {
        // Arcade retro de 1 a 4 jugadores; sale en Juegos y también en Math World (alsoMath)
        id: 'INVASORES',
        name: 'Invasión Pi',
        desc: 'Arcade retro de 1 a 4 jugadores: responde para disparar a los aliens o destruye solo las naves con respuestas falsas.',
        color: '#22d3ee',
        emoji: '👾',
        isSpecial: true,
        alsoMath: true,
        shareable: true,
        shareUrl: `${window.location.origin}/invasores`
    },
    {
        id: 'VANILA',
        name: 'VaniLa',
        desc: 'Forma palabras con 9 letras, ¡con su tilde! Solo, reto de 4 a 10 letras, en duelo escalando la montaña o en tablero con amigos. ES · CA · EN · FR.',
        color: '#A78BFA',
        emoji: '🔤',
        img: imgVaniLa,
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/vanila`
    },
    {
        id: 'BUNKER',
        name: 'Bunker',
        desc: 'Shooter 3D: dispara a las respuestas incorrectas.',
        color: '#27ae60',
        emoji: '🎯',
        isSpecial: true,
        shareable: true
    },
    {
        id: 'KARTINGED',
        name: 'Karting',
        desc: 'Carreras de karts con preguntas en los checkpoints.',
        color: '#FF6B00',
        emoji: '🚗',
        shareable: true
    },
    {
        id: 'RACING3D',
        name: 'Racing 3D',
        desc: 'Carreras en coche o en moto contra la IA en 3 circuitos (asfalto, tierra y ciudad) con preguntas en los checkpoints.',
        color: '#00C6FF',
        emoji: '🏁',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/carreras`
    },
    {
        id: 'AVIONES',
        name: 'Pilota el avión',
        desc: 'Despega, vuela por los aros entre montañas y responde pasando por el aro correcto. ¡Y aterriza!',
        color: '#29b6f6',
        emoji: '✈️',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/aviones`
    },
    {
        id: 'ESQUI',
        name: 'Slalom 3D',
        desc: 'Esquí alpino realista: baja entre puertas rojas y azules y responde en cada una a cámara lenta. Acierta y sigue bajando; si fallas, ¡a la nieve! Con rampas de salto. De 1 a 4 jugadores.',
        color: '#4fc3f7',
        emoji: '⛷️',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/esqui`
    },
    {
        id: 'PIKT_MATCH',
        name: 'PiKT Match',
        desc: 'Junta 3 fichas de la misma categoría: múltiplos, acentuación, órganos del cuerpo, clases de palabras, vocabulario en inglés… Fichas especiales, combos, niveles, modo Disparo de burbujas y modo dual para dos alumnos. Crea tu propio tablero y compártelo por enlace.',
        color: '#818cf8',
        emoji: '💎',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/piktmatch`
    },
    {
        id: 'EXPLORACION_ESPACIAL',
        name: 'Misión Sistema Solar',
        desc: 'Explora los planetas en 3D: calcula el viaje y los suministros, elige la energía y el laboratorio adecuados a cada mundo y completa su ficha de campo con datos reales. Mates, física, biología y tecnología.',
        color: '#7c4dff',
        emoji: '🚀',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/exploracion`
    },
    {
        id: 'ARCO',
        name: 'Tiro con arco',
        desc: 'Tensa el arco y clava la flecha en la diana correcta. Física real: la flecha cae y el viento la desvía. También con gafas VR.',
        color: '#7cb342',
        emoji: '🏹',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/arco`
    },
    {
        id: 'MANSION_PITAGORICA',
        name: 'Mansión Pitagórica',
        desc: 'Escape room 3D: responde, busca las pistas del candado y escapa. También con gafas VR.',
        color: '#7c3aed',
        emoji: '🏚️',
        isSpecial: true,
        shareable: true,
        shareUrl: `${window.location.origin}/mansion`
    },


{ id: 'APAREJADOS', name: 'AparejaDOS', desc: 'Encuentra las parejas correctas.', color: '#FF9800', img: imgAparejados, shareable: true },
    { id: 'RULETA', name: 'Ruleta', desc: 'Resuelve el panel oculto.', color: '#f1c40f', img: imgRuleta, shareable: true },
    { id: 'MATHLE', name: 'MathLe', desc: 'Adivina la ecuación matemática oculta.', color: '#1565C0', img: imgMathle, shareable: true },
    { id: 'THINKHOOT', name: 'PiLive', desc: 'Diviértete en vivo con tus compañeros.', color: '#9C27B0', img: imgPilive, isLive: true, shareable: true },
    { id: 'EAE', name: 'PictoTabú', desc: 'Dibuja o describe sin usar palabras tabú.', color: '#e67e22', emoji: '🎨✍️', img: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEg80nlTKknMfTBotTp1CGlbyfxwhJALm8EsZoOrxi3qKUZ5z8dgiezpsnVAh9UoCSvtA7FJ_0XifE0lN9_t8mAAQiH_nebCwjN5IwpvhjAi4JF-NcSEP0M972qoXd3HPtyjfzRWj-dZM9s/s1600/Captura+de+pantalla+2020-03-30+a+las+10.29.34.png', isLive: true, shareable: false },
    { id: 'OLYMPICLIVE', name: 'Olympic_Live', desc: 'Compite en minijuegos y cálculo.', color: '#D32F2F', img: imgOlympic, isLive: true, shareable: true },
    { id: 'AHORCADO', name: 'Ahorcado', desc: 'Adivina la palabra letra a letra.', color: '#6d28d9', emoji: '🪢', shareable: true },
    { id: 'SOPA', name: 'Sopa_letras', desc: 'Encuentra las palabras ocultas.', color: '#e67e22', img: imgSopa, shareable: true },
    { id: 'WORDLE', name: 'WordLe', desc: 'Adivina la palabra en 6 intentos.', color: '#2e7d32', img: imgWordle, shareable: true },
    {
        id: 'QUESTION_SENDER',
        name: 'Q-Sender',
        desc: 'Envía tus preguntas al profesor para crear un juego.',
        color: '#2c3e50',
        img: null,
        emoji: '📮',
        isSpecial: true,
        isHerramienta: true,
        shareable: true
    },
    {
        id: 'LENGUA_SIGNOS',
        name: 'Lengua_Signos',
        desc: 'Transcribe y aprende el alfabeto manual español.',
        color: '#2563EB',
        emoji: '🤟',
        isSpecial: false,
        isHerramienta: true,
        shareable: true
    },
    {
        id: 'SINTAXIS',
        name: 'Lengua',
        desc: 'Sintaxis, ortografía, morfología y léxico.',
        color: '#3498db',
        emoji: '📖',
        // Ruta propia: pikt.es/lengua es la vista por materia (MATERIA_SLUGS)
        slug: 'lenguacastellana',
        isSpecial: false,
        isHerramienta: true,
        shareable: true
    },
    {
        id: 'LISTENING',
        name: 'Listening',
        desc: 'Escucha y completa. Inglés y francés.',
        color: '#3498db',
        emoji: '🙉​',
        isSpecial: false,
        isHerramienta: true,
        shareable: true
    },
    {
        id: 'IRREGULAR_VERBS',
        name:'Irregular_Verbs',
        desc: 'Test de verbos irregulares en inglés.',
        color: '#8B5CF6',
        emoji: '📚',
        isSpecial: false,
         isHerramienta: true,
        shareable: true
    },
    {
        id: 'VISOR_3D',
        name: 'Visor_3D',
        desc: 'Visor 3D, Mi cole 3D y Diseña tu objeto: modelos, tu aula virtual y objetos de los alumnos, también con gafas de realidad virtual.',
        color: '#0d9488',
        emoji: '🧊',
        isSpecial: false,
        isHerramienta: true,
        shareable: true,
        shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/aula3d`
    },
    {
        id: 'ESCULPIR_3D',
        name: 'Esculpir_3D',
        desc: 'Taller de escultura 3D: talla madera, mármol o arcilla con gubia, cincel, taladro y torno, también con gafas VR.',
        color: '#b45309',
        emoji: '🗿',
        isSpecial: false,
        isHerramienta: true,
        shareable: true,
        shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/esculpir`
    },
    {
        id: 'COMIC',
        name: 'Comic',
        desc: 'Creador de cómics: viñetas, fondos, personajes, bocadillos y onomatopeyas. Se descarga en PNG o se envía al profesor.',
        color: '#e84393',
        emoji: '💬',
        isSpecial: false,
        isHerramienta: true,
        shareable: true,
        shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/comic`
    },
    {
        id: 'MATH_WORLD_PORTAL',
        name: 'Math World',
        desc: 'Entra a la zona exclusiva de aplicaciones matemáticas.',
        color: '#009688',
        emoji: '🌍',
        isPortal: true,
        isHerramienta: true,
        shareable: true
    },
    // --- JUEGOS DE MATEMÁTICAS (Saldrán en la segunda pantalla) ---
    { id: 'TRIGONOMETRIA', name: 'Trigonometría', desc: 'Triángulos, seno y coseno, problemas reales, identidades y ecuaciones.', color: '#0284c7', emoji: '🔺', isMath: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/trigonometria` },
    { id: 'PAU', name: 'PAU Matemáticas', desc: 'Exámenes reales de la PAU de Aragón (Mates II y CCSS): cada ejercicio clasificado, con lo que hay que saber antes, el tiempo y la solución paso a paso.', color: '#4f46e5', emoji: '🎓', isMath: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/pau` },
    { id: 'PAU_INGLES', name: 'PAU Inglés', desc: 'Exámenes de la PAU de Aragón de Inglés (ordinaria 2026 y modelo 2027): verdadero/falso con cita, preguntas, vocabulario, gramática y redacción, con respuestas y criterios.', color: '#1d4ed8', emoji: '🇬🇧', isHerramienta: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/pau/ingles` },
    { id: 'PAU_FRANCES', name: 'PAU Francés', desc: 'Exámenes de la PAU de Aragón de Francés (ordinaria 2026 y modelo 2027): vrai/faux, preguntas, léxico, gramática y producción escrita, con respuestas y criterios.', color: '#be123c', emoji: '🇫🇷', isHerramienta: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/pau/frances` },
    { id: 'DERIVADAS', name: 'Derivadas', desc: 'Calcula y aprende a derivar paso a paso, con teoría, gráficas, tangentes y optimización.', color: '#ea580c', emoji: '📈', isMath: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/derivadas` },
    { id: 'GEOMETRIX', name: 'Geometrix', desc: 'Áreas, volúmenes y regla virtual.', color: '#009688', emoji: '📐', isMath: true, shareable: true },
    {
        id: 'CALCULO',
        name: 'Calculo',
        desc: 'Agilidad mental y operaciones con tiempo.',
        color: '#E91E63',
        emoji: '🧠',
        isMath: true,
        shareable: true
    },
    {
        id: 'DINERO',
        name: 'Dinero',
        desc: 'Paga con billetes y monedas, vuelta, IVA y rebajas.',
        color: '#16a085',
        emoji: '💶',
        isMath: true,
        shareable: true
    },
    {
        id: 'FRACCIONES',
        name: 'Fracciones',
        desc: 'Laboratorio visual, ejercicios y tirón de cuerda.',
        color: '#7b1fa2',
        emoji: '🍰',
        isMath: true,
        shareable: true,
        shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/fracciones`
    },
    {
        id: 'ETIQUETAS',
        name: 'EtiquetaMe',
        desc: 'Identifica las partes de un diagrama poniendo las etiquetas correctas.',
        color: '#e74c3c',
        img: imgEtiquetas,
        isSpecial: false,
        isHerramienta: true,
        shareable: true
    },


    {
        id: 'ECUACIONES',
        name: 'Ecuaciones',
        desc: 'Despeja la X paso a paso.',
        color: '#3F51B5',
        emoji: '⚖️',
        isMath: true,
        shareable: true
    },
    {
        id: 'ECUACION_SISTEMAS',
        name: 'Sistemas de Ecuaciones',
        desc: 'Teoría, ejercicios y problemas: dibujos, 2×2, 3×3, no lineales y fichas PDF.',
        color: '#6c5ce7',
        emoji: '🧮',
        isMath: true,
        shareable: true
    },
    { id: 'FUNCIONES', name: 'Funciones', desc: 'Características de funciones, Representación', color: '#4CAF50', emoji: '📈', isMath: true, shareable: true },
    { id: 'GEOMETRÍA_ANALÍTICA', name: 'Geometría_Analítica', desc: 'Rectas, parábolas y análisis gráfico.', color: '#4CAF50', emoji: '♐​', isMath: true, shareable: true },


    { id: 'POLINOMIOS',   name: 'Álgebra',      desc: 'Operaciones con polinomios.',              color: '#FF9800', emoji: '✖️', isMath: true, shareable: true },
    { id: 'POTENCIAS_RAICES', name: 'Potencias y Raíces', desc: 'Propiedades de potencias y raíces: ejercicios aleatorios.', color: '#0ea5e9', emoji: '⚡', isMath: true, shareable: true },
    { id: 'CALCULADORA', name: 'Calculadora', desc: 'Retos con la Casio fx-82MS: teclas exactas y regularidades por descubrir.', color: '#0f766e', emoji: '🧮', isMath: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/calculadora` },
    { id: 'PIZARRAS_VERTICALES', name: 'Pizarras verticales', desc: 'Problemas de ingenio por temas para aulas de pensamiento, con instrucciones para el profesor.', color: '#4338ca', emoji: '🧱', isMath: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/pizarras_verticales` },
    { id: 'MATES_MANDOS', name: 'Mates con mandos', desc: 'Toda la clase responde a los ejercicios de Math World con mandos micro:bit.', color: '#0d9488', emoji: '🎮', isMath: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/matesmandos` },
    { id: 'LAB_MICROBIT', name: 'Laboratorio micro:bit', desc: 'Crea tu sala en 3D: GPS de clase, distancias, inclinómetro, brújula y más con micro:bit.', color: '#0369a1', emoji: '🛰️', isMath: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/labmicrobit` },
    { id: 'ESTADISTICA',  name: 'Estadística',  desc: 'Tablas, parámetros y representación gráfica.', color: '#9C27B0', emoji: '📊', isMath: true, shareable: true },
    { id: 'PROBABILIDAD', name: 'Probabilidad', desc: 'Simulador de dados: tipos, múltiples dados y análisis de frecuencias.', color: '#f59e0b', emoji: '🎲', isMath: true, shareable: true },
    { id: 'BINGO', name: 'Bingo', desc: 'Cantor automático con voz de sala de bingo: clásico, sumas, restas, multiplicaciones y divisiones. Cartones para imprimir.', color: '#e11d48', emoji: '🎱', isMath: true, isSpecial: true, shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/bingo` },

    { id: 'STORYCUBES', name: 'Story Cubes', desc: 'Crea historias en equipo usando dados con imágenes.', color: '#8e44ad', emoji: '🎲', shareable: true },
    { id: 'PUZZLE_IMAGENES', name: 'Puzzle de Imágenes', desc: 'Monta una foto recolocando sus piezas. 20 imágenes y 3 dificultades.', color: '#6c5ce7', emoji: '🧩', shareable: true },
    { id: 'FUTBOLQUIZZ', name: 'Fútbol Quizz', desc: 'Pizarra de fútbol por turnos: arrastra y dispara para marcar gol.', color: '#15803d', emoji: '⚽', shareable: true },
    { id: 'RETOS', name: 'Retos', desc: 'Conecta puntos y puzzles de lógica.', color: '#f39c12', emoji: '💡', shareable: true },
    { id: 'TRIVIAL', name: 'Trivial', desc: 'El clásico juego de preguntas por categorías para hasta 6 jugadores.', color: '#16213e', emoji: '❓', shareable: true },
    { id: 'CLIMBING', name: 'Climbing', desc: 'Trivial de escalada y simulador de caída. Se abre en una pestaña nueva.', color: '#0ea5e9', emoji: '🧗', shareable: true, shareUrl: `${window.location.origin}/escalada` },
    { id: 'DUELO_PIRATAS_RECURSO', name: 'Duelo Piratas', desc: '2 jugadores · cañonazos con tu recurso · múltiple opción, aparejados o pasapalabra.', color: '#0a1628', emoji: '🏴‍☠️', shareable: true },
    {
        id: 'ARKADE',
        name: 'Arkade',
        desc: 'Mini juegos clásicos: Tetris y más.',
        color: '#bf5af2',
        emoji: '🕹️',
        shareable: true,
        shareUrl: `${window.location.origin}/arkade`,
    },

];

// --- CATÁLOGO DE INFORMACIÓN POR JUEGO/HERRAMIENTA ---
export const GAME_INFO = {
    COMIC: {
        descripcion: 'Creador de cómics para clase. El alumno elige la distribución de viñetas (de 1 a 6, o una tira), pone un fondo a cada una (aula, colegio, ciudad, bosque, playa, espacio, castillo…), añade personajes (los avatares de Pikt, con expresiones: contento, triste, enfadado, sorprendido, dormido), objetos, bocadillos de diálogo, pensamiento, grito, susurro o narrador, y onomatopeyas (¡POW!, ¡ZAS!…). Todo se arrastra y se cambia de tamaño con el ratón o el dedo, y la cola de cada bocadillo se dirige hacia quien habla.',
        tipoPreguntas: 'Producción libre: contar una historia, resumir un tema, representar un diálogo en otro idioma, explicar un proceso científico o un hecho histórico en viñetas. El cómic se descarga en PNG, se imprime o se envía al profesor, que lo ve completo en Informes.',
        biblioteca: 'No necesita recursos: fondos, personajes y objetos vienen incluidos. Los cómics se guardan solos en el dispositivo («Mis cómics»).',
        multiplayer: 'Individual o por parejas en el mismo equipo. También sirve para que el profesor prepare un cómic y lo proyecte.',
        materias: ['Lengua', 'Inglés', 'Francés', 'Historia', 'Ciencias', 'Plástica', 'Tutoría'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    ESCULPIR_3D: {
        descripcion: 'Taller de escultura en 3D. El alumno elige una pieza (bloque, tronco, esfera o una bola de arcilla) y un material (madera con anillos, mármol con vetas, arcilla o jabón, cada uno con su dureza) y la talla con gubia, cincel, taladro, cepillo o lija, o le añade arcilla. Tiene torno para hacer cuerpos de revolución, deshacer, medida del volumen en vivo y exportación a STL para imprimir la pieza en 3D. Se usa con ratón o dedo, y con gafas de realidad virtual (Quest y similares) se esculpe con los mandos: la herramienta va en la mano, el mando vibra al tocar el material y la otra mano gira la pieza.',
        tipoPreguntas: 'Retos de forma: aparece la silueta de un cubo, cilindro, cono, pirámide, esfera o peón de ajedrez dentro del bloque y hay que tallar hasta igualarla. Al terminar se calcula el parecido (volumen común entre volumen total), cuánto material sobra y cuánto se quitó de más, junto a la fórmula del volumen de la figura. El resultado se puede enviar al profesor.',
        biblioteca: 'No necesita recursos: los retos y materiales vienen incluidos.',
        multiplayer: 'Individual. En clase se pueden pasar las gafas por turnos y proyectar la pieza.',
        materias: ['Plástica', 'Tecnología', 'Matemáticas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    VISOR_3D: {
        descripcion: 'Tres herramientas 3D en una. MI COLE 3D: el aula en 3D (también con gafas de realidad virtual) donde el profesor coloca las mesas y a los alumnos (chicas, chicos y su estatura), escribe en la pizarra de tiza, da una lección con diapositivas creadas con su propia IA o pone su presentación de Canva en la pantalla, coloca modelos del visor, graba vídeos para publicar y comparte la clase con un enlace para Classroom. DISEÑA TU OBJETO: cada alumno programa un objeto 3D interactivo con un minilenguaje sencillo (o con su IA), lo moldea y lo envía a la «clase conjunta» con su diálogo en el idioma que estudie. VISOR 3D: visor de modelos 3D para clase. El alumno gira, acerca y examina piezas reales (un cráneo, una máquina, un templo) arrastrando con el ratón o el dedo, y puede ver la malla de triángulos o reproducir las animaciones que traiga el modelo. Con unas gafas de realidad virtual (Quest y similares) se entra en modo inmersivo: el modelo aparece flotando delante y se agarra, se gira y se agranda con los mandos. El profesor añade modelos descargados de Sketchfab subiéndolos a Cloudinary o pegando su URL, y comparte cada uno con un enlace que funciona sin registrarse.',
        tipoPreguntas: 'Dos modos. En "etiquetas" el profesor marca puntos sobre el modelo (un músculo, una pieza) con su nombre y una explicación, y el alumno los pincha para leerla. En "modo reto" se ocultan los nombres y el alumno debe localizar la pieza que se le pide pinchando el marcador correcto; al terminar puede enviar el resultado al profesor.',
        biblioteca: 'Galería propia: los modelos fijos del centro más los que añada el profesor en su navegador. Formato admitido: .glb / .gltf (en Sketchfab, "Download 3D model → Autoconverted format → glTF"). Cada modelo muestra autor y licencia, como exigen las licencias Creative Commons.',
        multiplayer: 'Individual. También sirve para proyectar en clase y explorar en gran grupo, o para pasar las gafas de VR por turnos.',
        materias: ['Universal', 'Biología y Geología', 'Ciencias Sociales', 'Historia', 'Tecnología', 'Plástica'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    PASAPALABRA: {
        descripcion: 'Juego de vocabulario tipo concurso televisivo. El alumno debe adivinar una palabra por cada letra del abecedario usando la pista dada. Ideal para repasar vocabulario de cualquier materia.',
        tipoPreguntas: 'Definiciones o pistas que llevan a una palabra (una por cada letra del abecedario). El profesor crea las preguntas desde el Panel Docente.',
        biblioteca: 'No incluye biblioteca propia. El profesor debe crear un recurso con las preguntas y palabras.',
        multiplayer: 'Individual. Se puede jugar por turnos en clase para hacerlo más dinámico.',
        materias: ['Universal', 'Lengua y Literatura', 'Inglés', 'Ciencias Sociales', 'Historia'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    CAZABURBUJAS: {
        descripcion: 'Burbujas flotantes aparecen en pantalla con posibles respuestas. El alumno debe explotar la burbuja correcta antes de que desaparezca. Ritmo rápido y muy motivador.',
        tipoPreguntas: 'Preguntas de opción múltiple de cualquier materia y nivel. El profesor crea el recurso.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Individual (modo competición por puntuación).',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    ENIGMIC: {
        descripcion: 'Acertijo de lógica (cuadrado latino / puzzle de Einstein) para clase de idiomas. El tablero tiene N casillas y varias categorías (profesiones, acciones, objetos, colores, comidas, mascotas, países); cada elemento ocupa una casilla distinta. El alumno lee las pistas EN EL IDIOMA QUE ESTUDIA y deduce dónde va cada uno. El generador garantiza que cada enigma tiene una única solución posible.',
        tipoPreguntas: 'Pistas generadas automáticamente en inglés, francés, catalán o español: posición ("The doctor is in position 3"), enlaces entre categorías ("The doctor sings"), negaciones ("does not wear blue") y preposiciones de lugar ("immediately to the left of", "next to", "between … and …", "at one of the two ends").',
        biblioteca: 'Biblioteca propia de vocabulario (7 categorías × 6 elementos) en español, inglés, francés y catalán. Dos modos: leer las pistas o solo escucharlas (comprensión oral, sin texto ni traducción). Tablero de 5 o 6 casillas y de 2 a 5 categorías. No necesita recurso del profesor.',
        multiplayer: 'Individual. También se puede proyectar y resolver en gran grupo.',
        materias: ['Inglés', 'Francés', 'Catalán', 'Lengua y Literatura', 'Matemáticas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    MONEYBOARD: {
        descripcion: 'Tablero de concurso por equipos al estilo Jeopardy: 6 categorías en columnas y casillas de 100 a 500 puntos. El equipo de turno elige casilla, se proyecta la pregunta y el profesor puntúa con ✓/✗ (o el juego corrige solo). Incluye casilla “Pikt Doble” que vale el doble, temporizador, deshacer puntuación, clasificación y una pregunta final con apuestas. Desde el propio juego se puede crear un tablero nuevo escribiendo las preguntas de cada categoría (se guarda como recurso normal y sirve también para el resto de juegos).',
        tipoPreguntas: 'Cualquier recurso con 2 o más hojas: cada hoja es una categoría. Admite opción múltiple, respuesta corta, rellenar hueco y ordenar.',
        biblioteca: 'Buscador de todos los recursos públicos con varias hojas + editor propio de tableros.',
        multiplayer: 'De 2 a 6 equipos en la misma pantalla (pizarra digital o proyector).',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    CALAMAR: {
        descripcion: 'Juego 3D inspirado en "luz roja, luz verde": los jugadores avanzan por la pista hacia la muñeca gigante, que gira la cabeza cada pocos segundos. Con la LUZ VERDE se responde: cada acierto es un paso adelante y cada fallo un paso atrás. Si alguien responde con la LUZ ROJA, la muñeca lo detecta y queda eliminado. Gana quien llega a la meta. Al terminar se guardan por separado las preguntas acertadas y las falladas.',
        tipoPreguntas: 'Cualquier recurso: selección múltiple, respuesta corta, rellenar hueco y ordenar (formato PiLive/PRO y Burbujas).',
        biblioteca: 'Buscador de recursos públicos del profesor y un modo libre con preguntas variadas de varias materias.',
        multiplayer: 'Individual y online: el profesor crea una sala (código + QR) y todos los alumnos corren a la vez en la misma pista, con la luz sincronizada.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    ESCAPE_HALLOWEEN: {
        descripcion: 'Dos ambientaciones: 🎃 Halloween y 🎄 Navidad («El Grinch roba la Navidad»: la cabaña nevada de Papá Noel, disfraces navideños, villancicos y narrador; cada sala recupera un regalo y al final hay que atrapar al Grinch). Además del modo clásico con preguntas, hay salas de juego para resolver en la pizarra: unir los puntos, relojes de arena, jarras, MathLe, letras revueltas, Enigmic y acertijos de ingenio. Escape room cooperativo de Halloween, «La mansión del zombi». El profesor proyecta la mansión y la clase recorre sus salas, una por materia: Matemáticas (laboratorio del Dr. Calavera), Geografía (biblioteca de los mapas malditos), Biología (sala de los huesos), Historia (galería de retratos), Lengua (cripta de los pergaminos) e Inglés (desván de la bruja). Los aciertos de todos cargan la energía de cada puerta; después aparece un candado cuyas pistas están repartidas entre los móviles, así que hay que hablar y juntarlas. Cada sala da un amuleto (una vida más) para la batalla final de toda la clase contra un zombi. El profesor elige las pruebas una a una (puede repetir materia, p. ej. un escape room solo de Matemáticas con fracciones, ecuaciones…) y puede crear pruebas propias con su texto y un código que los alumnos buscan por el aula. Cada alumno se disfraza (fantasma, vampiro, bruja, calabaza, esqueleto…) y su personaje aparece en la mansión 3D proyectada, pasando de sala en sala hasta el sótano del zombi.',
        tipoPreguntas: 'Opción múltiple generada al momento con los bancos de las apps de cada materia: cálculo (Primaria o ESO), banderas y capitales, anatomía, personajes históricos, ortografía y léxico, y verbos irregulares en inglés. Los candados se responden escribiendo: un código de 4 cifras, una capital, un órgano o hueso, un personaje, una palabra con las letras desordenadas o una contraseña en inglés.',
        biblioteca: 'No necesita recursos: usa los bancos de Geografía, Biología, Historia (¿Quién es quién? histórico), Lengua e Inglés de la plataforma. Los escape rooms se pueden guardar (privados o en la biblioteca pública) y volver a abrir. Además, cualquier sala puede usar las preguntas de un recurso creado por otro profe (opción múltiple, respuesta corta o rellenar hueco).',
        multiplayer: 'Toda la clase a la vez y en el mismo equipo: el profesor crea la sala (código + QR) y la proyecta, y cada alumno juega con su móvil. Se configuran la etapa, las salas, el tiempo, la duración de cada sala y la dificultad del zombi. Si se acaba el tiempo, el zombi despierta antes y con más vida; si gana el zombi, hay revancha. También se puede jugar SIN MÓVILES: modo pizarra con fichas en papel (cuadernillo con preguntas, candados y tarjetas de pistas recortables, y hoja de respuestas de media página), con las mismas preguntas que se proyectan y versiones con soluciones para el profe.',
        materias: ['Matemáticas', 'Geografía', 'Historia', 'Biología', 'Lengua y Literatura', 'Inglés'],
        etapas: ['Primaria', 'ESO'],
    },
    CONDUCCION: {
        descripcion: 'Simulador de conducción y educación vial en 3D. Catálogo de señales de tráfico (peligro, prioridad, prohibición, obligación, indicación, semáforos, agentes y marcas viales) con qué hacer ante cada una. Conducción libre o examen práctico, en coche o en moto, por una ciudad con avenidas de 50, calles de 30, calle residencial de 20, calles de sentido único, una glorieta, semáforos, STOP, ceda el paso, cruces sin señalizar, pasos de cebra con peatones, un colegio y tráfico. Para el permiso de moto incluye además una pista de maniobras (slalom, pasillo lento y frenada). Detecta las infracciones y las clasifica en eliminatorias, deficientes y leves como en el examen real. Vista desde el asiento (o el casco) o exterior, con retrovisores que reflejan el tráfico; en el ordenador se mira a los lados con el ratón. Modo inmersivo con gafas VR (WebXR) y gafas de cartón en el móvil. Fichas en PDF: test en papel con hoja de respuestas y lámina de señales.',
        tipoPreguntas: 'Test teórico de 3 opciones: examen tipo DGT del permiso B o de moto A2 (30 preguntas, 30 minutos, máximo 3 fallos) o práctica por temas (señales, prioridad, velocidad, peatones, seguridad, normas y moto) con explicación de cada respuesta.',
        biblioteca: 'No necesita recursos: incluye el banco de preguntas y las señales dibujadas.',
        multiplayer: 'Individual. Ordenador (teclado, mando o volante USB), móvil o tablet (volante y pedales táctiles o inclinando el móvil) y gafas VR. Al acabar se puede enviar el informe al profesor con los fallos o las infracciones.',
        materias: ['Tutoría', 'Tecnología'],
        etapas: ['ESO', 'Bachillerato'],
    },
    OVNI: {
        descripcion: 'Juego 3D de clasificar palabras: pilotas un ovni de noche sobre una granja donde pasean vacas, ovejas, cerdos, gallinas y caballos, cada uno con un cartel con una palabra. El enunciado pide una categoría («Abduce: VERBOS») y hay que colocarse encima de los animales correctos y subirlos con el rayo tractor. Si abduces uno equivocado, la nave lo escupe y pierdes una vida. Los animales se asustan y huyen si te acercas (se puede elegir tranquilos, normales o asustadizos).',
        tipoPreguntas: 'Clasificación en categorías: cada ronda pide una categoría y los animales llevan palabras de esa y de otras. Bancos integrados por materia, por ejemplo: categorías gramaticales, géneros literarios, países por continentes, etapas de la historia, estados de la materia, fuentes de energía, vertebrados e invertebrados, huesos y músculos, aparatos del cuerpo, familias de instrumentos, materiales, colores y técnicas artísticas, verbos regulares e irregulares, play/go/do con deportes, vocabulario en inglés y francés, tipos de deportes, capacidades físicas, emociones y hábitos saludables. Además, un bloque de Números que genera rondas nuevas cada vez (Primaria o ESO): primos, compuestos, divisores de un número, múltiplos de un número, fracciones irreducibles, potencias de 2 y de 3, y mayores o menores que un número (en ESO con decimales y negativos); cada número equivocado explica por qué (por ejemplo, 21 = 3 × 7). Al final se muestra qué palabras se confundieron y a qué categoría pertenecían.',
        biblioteca: 'No necesita recursos: 35 bancos de categorías agrupados por las materias de la portada (Matemáticas, Lengua, Geo e Historia, Física y Química, Biología, Música, Tecnología, Plástica, Idiomas, Educación Física y Tutoría), un generador de rondas de números y una opción «Mis categorías» para escribir las propias (una categoría por línea).',
        multiplayer: 'Individual (3 vidas) o duelo de 2 jugadores en pantalla dividida: dos ovnis en la misma granja con el mismo enunciado, acierto +1 y error −1 (J1 WASD + Espacio, J2 flechas + Enter, o un joystick y un botón por mitad en pantalla táctil). Al acabar se envía el informe al profesor con la configuración y la explicación de cada error. Incluye una ficha en PDF del mismo contenido (con tabla de clasificar y soluciones) para trabajarlo antes de jugar en clase.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO'],
    },
    INVASORES: {
        descripcion: 'Arcade retro con estética de recreativa (fondo estrellado, colores neón y letras pixeladas) y botones grandes pensados para la pizarra digital y la tablet. Dos modos. «Dispara al responder»: un alien baja con una pregunta y hay que teclear la respuesta en el teclado virtual (o elegir A-D) y pulsar FUEGO antes de que toque el suelo; si se falla, se puede volver a intentar. «Filtro de respuestas»: bajan hasta 4 naves, cada una con una respuesta; se pilota la nave y hay que destruir solo las falsas y dejar pasar la correcta (si se destruye la buena, se pierde una vida). Cada 5 aciertos se sube de nivel y los aliens bajan más rápido.',
        tipoPreguntas: 'Matemáticas: cálculo rápido generado al azar (sumas, restas, tablas, divisiones exactas y enteros, en 3 dificultades) o los ejercicios de todas las apps de Math World. Otras materias: bancos propios de Inglés, Geografía, Biología y Física y Química, o cualquier recurso del profesor (opción múltiple, respuesta corta o rellenar hueco; en «Dispara al responder» también se puede escribir la respuesta con un teclado de letras).',
        biblioteca: 'No necesita recursos: el cálculo se genera solo y trae bancos de varias materias. También admite los recursos públicos del profesor (buscador) o uno concreto por su código.',
        multiplayer: 'De 1 a 4 jugadores a la vez en la misma pantalla, cada uno con su zona y sus controles (en el móvil 1 jugador, en tablet o portátil hasta 2 y en un PC grande o pizarra hasta 4). Modo competitivo (todos reciben las mismas preguntas y gana quien más puntos suma) o cooperativo (vidas compartidas). Con teclado: J1 fila de números o A/D/W y J2 teclado numérico o flechas. Partida libre o de 2, 3 o 5 minutos. También con mandos micro:bit y la antena USB, sin reprogramarlos (como en el Ovni): en «Dispara al responder» se elige la letra A-D o se marca el número, y en «Filtro» se inclina para mover y se agita para disparar; el primer mando que se mueve coge una zona libre, ⏭ pasa el mando al siguiente alumno y con «Turnos» rota solo tras cada pregunta, así juega toda la clase. Al acabar, cada jugador puede enviar su informe al profesor con las preguntas falladas, y con mandos se guarda un informe con los resultados de cada mando.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO'],
    },
    VANILA: {
        descripcion: 'Juego de palabras al estilo de los concursos de letras, en español, catalán, inglés y francés: salen 9 letras y hay que formar todas las palabras posibles escribiendo bien la tilde (y la ç o la l·l en catalán): tocando una letra de la palabra se le pone. Las palabras se comprueban con los diccionarios ortográficos de LibreOffice (cientos de miles de formas, con plurales y conjugaciones). Al acabar cada ronda se muestran la palabra más larga posible y las tildes a repasar. Desde el menú se puede saltar al Wordle, que usa el mismo diccionario.',
        tipoPreguntas: 'Cuatro modos. Solo: 1, 3 o 5 rondas de 30 s a 2 min, con sorteo automático o pidiendo «vocal / consonante». Reto: aparece una palabra de 4 letras desordenada y hay que encontrarla antes de que acabe el tiempo (15-90 s por palabra); con cada acierto la siguiente tiene una letra más, y el reto se supera al resolver la de 10. Duelo: dos jugadores en la misma pantalla con las mismas letras, que cambian cada 20-90 s; cada punto sube a su escalador por la montaña y gana quien llega antes a la cumbre (50-200 puntos). Tablero: tipo Scrabble, de 2 a 6 jugadores por turnos con 9 letras cada uno, cruzando las palabras en un tablero de 15×15 con casillas de premio; se juega en el mismo dispositivo (cada uno destapa sus letras en su turno y lo pasa, como el dominó) u online, cada uno en el suyo.',
        biblioteca: 'No necesita recursos: las letras se sortean y se comprueban con el diccionario integrado de cada idioma.',
        multiplayer: 'Individual (con envío al profesor), duelo de 2 jugadores en el mismo dispositivo y tablero de 2 a 6 jugadores en el mismo dispositivo o la pizarra (pasándolo por turnos) u online con sala, código y QR (el profesor puede proyectar el tablero).',
        materias: ['Lengua y Literatura', 'Inglés', 'Francés', 'Catalán'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    LAB_MICROBIT: {
        descripcion: 'Laboratorio de matemáticas con micro:bit y entorno 3D. Cada usuario crea su sala (medidas, suelo, paredes, muebles y satélites) y la usa con un GPS de clase: tres satélites pitan y el receptor mide cuánto tarda el sonido en llegar; con las distancias se dibujan circunferencias y la posición sale de su intersección, con el sistema de ecuaciones paso a paso. Incluye medidor de distancias, inclinómetro (altura de un árbol con la tangente), brújula (recorridos con rumbos y vectores), registrador de temperatura, luz y sonido con estadística, y cronómetro de caída libre (h = ½gt²).',
        tipoPreguntas: 'No usa preguntas: son instrumentos de medida y retos (ir a un punto de coordenadas, calcular alturas, rumbos, g…).',
        biblioteca: 'Plantillas de sala (aula, patio, sala vacía). Las salas se guardan en el navegador y se pueden exportar e importar.',
        multiplayer: 'Para toda la clase en la pizarra, con 5 micro:bit V2 (antena, 3 satélites e instrumento). Todo funciona también en simulación, sin placas.',
        materias: ['Matemáticas', 'Física', 'Tecnología'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    MATES_MANDOS: {
        descripcion: 'Quiz para toda la clase con mandos micro:bit y los ejercicios de Math World. El profe elige temas, tipos de ejercicio y nivel; la pregunta se proyecta y cada alumno responde desde su mando. Gana quien acierta más y más rápido.',
        tipoPreguntas: 'Ejercicios generados al azar de cálculo, números, fracciones, dinero, divisibilidad, potencias, medidas, geometría, estadística, probabilidad, ecuaciones, sistemas, álgebra, funciones y geometría analítica. Se responde con letras A-D (cualquier ejercicio) o marcando el número (solo resultados enteros).',
        biblioteca: 'No necesita recursos: los ejercicios se generan al azar.',
        multiplayer: 'Toda la clase a la vez, un mando por alumno, con una micro:bit antena conectada por USB al ordenador (Chrome o Edge). Se puede probar con mandos virtuales.',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    BINGO: {
        descripcion: 'Bingo de 90 bolas para la clase con un cantor automático: saca las bolas solo, con el ruido del bombo, pausas dramáticas y la voz de un locutor de sala de bingo («el 15… ¡la niña bonita!», «el 22… ¡los dos patitos!», «el 56… ¡cinco, seis!»). Panel del 1 al 90 que se va iluminando y lista de las bolas que han salido.',
        tipoPreguntas: 'Siete modos: Clásico (los números), Vocabulario en inglés o francés (90 palabras en 9 temas, por voz o con imágenes), Sumas, Restas, Multiplicaciones y divisiones, Divisiones y Mezcla. En los de operaciones se canta la operación, se deja tiempo para calcular y luego se dice el resultado, que es lo que se marca en el cartón. Nivel fácil o difícil y tiempo entre bolas ajustable.',
        biblioteca: 'No necesita recursos. Cartones para imprimir (3 o 6 por folio, con color y título) que valen para el clásico y las operaciones, y cartones grandes de vocabulario con palabras o imágenes; cada uno lleva serie y número para comprobar la línea o el bingo en pantalla.',
        multiplayer: 'Toda la clase a la vez con los cartones en papel, proyectando el cantor en la pizarra digital. Botones de ¡Línea! y ¡Bingo! para comprobar el cartón.',
        materias: ['Matemáticas', 'Idiomas', 'Inglés', 'Francés'],
        etapas: ['Primaria', 'ESO'],
    },
    SIXSEVEN: {
        descripcion: 'Minijuegos de cálculo mental con estética neón donde el protagonista es el número 67. Cada acierto hace que salgan flotando seises y sietes, como los corazones de un directo.',
        tipoPreguntas: 'Tres modos. Speed Run: 6 rondas de operaciones con el 67 (sumas y restas, multiplicaciones y combinadas), con 13 s por ronda o sin tiempo; en nivel Hard las cuatro opciones acaban en la misma cifra, así que hay que hacer la cuenta. Target 67: con 6 números y las cuatro operaciones hay que llegar exactamente a 67 (siempre hay solución y se puede consultar); en nivel Hard no basta con sumar y restar y hay que usar 5 o 6 números con multiplicaciones o divisiones. Neon Grid: deslizar sobre 3 casillas que formen una operación correcta (A + B = C, resta, multiplicación o división), con al menos 5 jugadas siempre disponibles, o tocar los múltiplos de 6 y de 7, con combos y tiempo de 67 s, 130 s o libre.',
        biblioteca: 'No necesita recursos: las operaciones se generan al azar.',
        multiplayer: 'Individual, con ranking online en Speed Run (puntos según la rapidez de cada respuesta) y Neon Grid (por modo y tiempo); en caso de empate gana quien lo consiguió antes. También se puede proyectar y jugar en gran grupo.',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    BUNKER: {
        descripcion: 'Shooter 3D en primera persona: cada pregunta hace aparecer soldados, cada uno con una respuesta sobre la cabeza. Dispara a las respuestas incorrectas y deja en pie la correcta para pasar a la siguiente pregunta. Cuidado: si disparas a la correcta pierdes vida y los enemigos avanzan hacia ti.',
        tipoPreguntas: 'Opción múltiple (1 correcta + hasta 3 incorrectas). Usa los mismos recursos que Burbujas/Pikatron. También se puede jugar sin recurso, con 4 materias integradas (Matemáticas, Geografía, Inglés y Ciencias).',
        biblioteca: 'Incluye 4 bancos propios de preguntas (modo libre) y un buscador de recursos públicos del profesor.',
        multiplayer: 'Individual. Compatible con ratón/teclado y pantalla táctil.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    FUTBOLQUIZZ: {
        descripcion: 'Dos modos. Pizarra: fútbol táctil por turnos; antes de tirar hay que responder una pregunta (si aciertas arrastras y disparas; si fallas, pasa el turno). Partido 3D: fútbol en tiempo real, 3 + portero contra el ordenador (3 niveles); cada pregunta acertada da un súper tiro ⚡ y 3 aciertos seguidos, turbo.',
        tipoPreguntas: 'Respuesta corta, opción múltiple, ordenar y rellenar (aspecto PiLive). Admite recursos de tipo PiLive, Burbujas y Pasapalabra. También se puede jugar sin recurso (modo libre).',
        biblioteca: 'No incluye biblioteca propia: reutiliza los recursos del profesor (PiLive / Burbujas / Pasapalabra) por código o búsqueda por tema.',
        multiplayer: 'Pizarra: 2 jugadores por turnos en el mismo dispositivo o 1 contra el ordenador. Partido 3D: 1 jugador contra el ordenador (teclado o mandos táctiles).',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    PIKATRON: {
        descripcion: 'Juego tipo endless runner: el personaje corre automáticamente y el alumno responde preguntas para saltar obstáculos y seguir avanzando. Gran motivación.',
        tipoPreguntas: 'Opción múltiple de cualquier materia. Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Individual.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO'],
    },
    PIKATRON_2: {
        descripcion: 'Variante del Pikatron con mecánica de plataformas. El personaje salta entre plataformas y el alumno responde preguntas para progresar por distintos escenarios.',
        tipoPreguntas: 'Opción múltiple de cualquier materia. Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Individual.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO'],
    },
    KARTINGED: {
        descripcion: 'Carrera de karts en 3D. Los alumnos compiten respondiendo preguntas en los checkpoints para acelerar. Se puede jugar en red local con varios dispositivos simultáneamente.',
        tipoPreguntas: 'Opción múltiple de cualquier materia. Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Sí, multijugador en red local (hasta 4 jugadores en tiempo real).',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    RACING3D: {
        descripcion: 'Carrera en 3D, en coche o en moto, contra 3 o 4 rivales con IA. Tres circuitos: «Circuito Pi» de asfalto con pianos, gradas y boxes; «Rally de tierra» entre pinos y balas de paja, donde el coche derrapa; y un «Gran Premio urbano» por las calles de la ciudad del simulador de conducción. En cada checkpoint (3 a 5 por vuelta) la carrera se detiene para responder: acierto = turbo, fallo = +5 s y frenazo. Se elige el número de vueltas. Controles: flechas para acelerar y girar, espacio para frenar y flecha abajo para marcha atrás desde parado; en el móvil, botones táctiles.',
        tipoPreguntas: 'Opción múltiple o respuesta corta (las de escribir se convierten en opciones) de cualquier materia: recursos del profesor, preguntas de PiKT por etapa y materia, o el banco de educación vial del test de conducir.',
        biblioteca: 'No necesita recursos: incluye las preguntas de PiKT y las de educación vial. También admite los recursos públicos del profesor.',
        multiplayer: 'Individual contra la IA (3 o 4 rivales). Ranking por recurso, hoja y circuito; al acabar se puede enviar el informe al profesor con las preguntas falladas.',
        materias: ['Universal'],
        etapas: ['ESO', 'Bachillerato'],
    },
    AVIONES: {
        descripcion: 'Simulador de vuelo en 3D: despega desde el aeropuerto, sigue el circuito de aros entre valles, montañas nevadas y la costa, y aterriza en la pista al final. En las puertas de pregunta aparecen 4 aros de colores (A, B, C y D): se responde pasando con el avión por el aro de la respuesta correcta. Acierto = turbo, fallo = +5 s; si te estrellas vuelves al último aro con +10 s. Puntos por aros, aciertos, tiempo y un bonus por aterrizaje suave. Teclado (W/S potencia, flechas para el morro y para inclinarse), mando o pantalla táctil (joystick y palanca de potencia). Cámara por detrás o desde la cabina.',
        tipoPreguntas: 'Opción múltiple (las de escribir se convierten en opciones) de cualquier materia: recursos públicos del profesor o preguntas de PiKT por etapa y materia. También se puede volar sin preguntas.',
        biblioteca: 'No necesita recursos: incluye las preguntas de PiKT. También admite los recursos públicos del profesor.',
        multiplayer: 'Individual (pronto, dos pilotos en pantalla partida). Al acabar se puede enviar el informe al profesor con las preguntas falladas.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    PIKT_MATCH: {
        descripcion: 'Juego de tipo «tres en raya» (match-3) por categorías con estética de cristal luminoso. Cada ficha muestra un elemento distinto (un número, una palabra, una operación) y se hace grupo al alinear 3 o más fichas de la MISMA categoría, en horizontal o en vertical. Se juega tocando dos fichas vecinas o deslizando, pensado para la pizarra digital, la tablet y el móvil. Línea de 4 = ficha cargada (barre su fila o columna); línea de 5 o en L/T = Núcleo PiKT (se lleva todas las fichas de una categoría). Cada grupo muestra un aviso con la categoría y sus elementos. Objetivos por categoría y niveles con límite de movimientos o modo libre. Fichas en modo guiado (color e icono por categoría), reto (todas iguales: hay que leer) o reto con colores trampa. Tablero 6×6, 7×7 u 8×8. Segundo juego, «Disparo de burbujas»: se apunta y se lanza una burbuja para juntarla con 2 o más de su misma categoría; las que quedan sueltas caen y cada pocos fallos baja el techo (guía de tiro completa, corta o sin guía; cambiar burbuja). Modo dual: dos alumnos a la vez en la pizarra con pantalla dividida y el mismo tablero; gana quien supere antes el nivel.',
        tipoPreguntas: 'Clasificar elementos en categorías. 38 tableros PiKT por materias: Matemáticas (múltiplos, cálculo equivalente, fracciones/decimales/%, tipos de números, geometría, unidades), Lengua (acentuación, clases de palabras, sinónimos, géneros, tiempos verbales), Inglés, Francés, Biología, Física y Química, Geografía e Historia, Tecnología, Plástica, Música, Educación Física y Tutoría.',
        biblioteca: 'No necesita recursos. El profesor puede crear su tablero (3 a 6 categorías con sus palabras), probarlo, guardarlo en el dispositivo, exportarlo/importarlo en JSON y compartirlo con un enlace que los alumnos abren sin registrarse. El juego avisa de palabras repetidas en dos categorías.',
        multiplayer: 'Individual o toda la clase en la pizarra. El progreso (nivel y récord por tablero) se guarda en el dispositivo, sin registro.',
        materias: ['Matemáticas', 'Lengua', 'Ciencias Naturales', 'Inglés', 'Universal'],
        etapas: ['Primaria', 'ESO'],
    },
    EXPLORACION_ESPACIAL: {
        descripcion: 'Juego de exploración del sistema solar en 3D (con las texturas del simulador). Ruta de 8 destinos: Luna, Marte, Venus, Mercurio, Júpiter (base en Calisto), Saturno (Titán), Urano (estación orbital) y Neptuno (Tritón). Cada destino tiene 3 fases: 1) Trayecto y supervivencia: tiempo de viaje con la distancia y la velocidad, comida o agua reciclada para la tripulación, retraso de las comunicaciones y cómo aterrizar; 2) Asentamiento y laboratorio: luz solar con la ley de la inversa del cuadrado, fuente de energía (solar, nuclear/RTG…), producción de alimentos, peso con la gravedad del lugar y emplazamiento del laboratorio (superficie, estación flotante, órbita o luna), que se va construyendo en 3D con cada acierto; 3) Ficha de campo: duración del día y del año, tamaño comparado y tipo de planeta. Al acabar se desbloquea la ficha con los datos reales y la ruta al siguiente destino. Modo guiado (pistas con la fórmula) o misión avanzada (elegir la fórmula, datos de sobra, conversiones de km/s, volumen), y duración rápida (7 retos) o completa (13). Bitácora con créditos, estrellas, resultados por ámbito y un debate final: ¿qué laboratorio fue el más difícil?',
        tipoPreguntas: 'Problemas numéricos con datos reales del sistema solar (con margen para redondear) y decisiones razonadas de opción múltiple que explican por qué cada opción es correcta o no. Los parámetros cambian en cada partida.',
        biblioteca: 'No necesita recursos: los retos se generan con los datos reales de cada planeta.',
        multiplayer: 'Individual. La campaña se guarda en el dispositivo y se puede continuar otro día. Se puede enviar la bitácora al profesor en cualquier momento (con los retos y el texto del debate).',
        materias: ['Física y Química', 'Biología', 'Matemáticas', 'Tecnología'],
        etapas: ['ESO'],
    },
    ESQUI: {
        descripcion: 'Descenso de slalom en 3D con aspecto realista (nieve con destellos, pinos nevados, sombras suaves, niebla de montaña, spray de nieve en los giros). Se baja la pista pasando entre las puertas rojas y azules; en cada puerta salta una pregunta a cámara lenta (o con el descenso parado) y un tiempo para responder. Acierto = sigues la bajada sin perder velocidad, con puntos y combo; fallo o tiempo agotado = caída sobre la nieve. Puertas saltadas +3 s. Modos contrarreloj o 3 vidas, 10 a 25 puertas y trazado fácil, normal o difícil. Teclado (A/D o flechas, W huevo, S derrapar) y respuestas con 1-4 o el ratón; en el móvil se gira arrastrando el dedo y se responde con botones grandes.',
        tipoPreguntas: 'Opción múltiple (2, 3 o 4 respuestas), verdadero/falso, respuesta corta y numérica (con tolerancia), con imagen o audio opcional. Banco propio por categorías (cultura general, matemáticas, cálculo mental, ciencias, historia y geografía) y dificultad; recursos públicos de los profesores y de PiKT; o un cuestionario propio en JSON (se puede pegar o cargar un archivo).',
        biblioteca: 'No necesita recursos: trae su propio banco de preguntas y el de PiKT. También admite los recursos públicos del profesor y cuestionarios en formato JSON.',
        multiplayer: '1 jugador (contrarreloj con récord) o de 2 a 4: pantalla dividida en el ordenador (cada uno con sus teclas o con su joystick en un monitor táctil), con los móviles como mando escaneando un QR (se inclina el móvil para girar y la pregunta llega al móvil de cada uno), o por turnos pasando el dispositivo, con el fantasma de la mejor bajada y marcador comparativo. A 1 jugador también se puede bajar con unas gafas de realidad virtual (Meta Quest, botón 🥽 VR). Al acabar se puede enviar el informe al profesor.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    ARCO: {
        descripcion: 'Tiro con arco en 3D en un campo al aire libre con bosque y montañas. Se tensa el arco (cuanto más, más rápida sale la flecha), se apunta y se suelta: la flecha cae con la distancia, el aire la frena y el viento la desvía. Dos modos: preguntas con 4 dianas (A, B, C y D) para clavar la flecha en la correcta, o clases de palabras (como el Ovni) con 8 dianas para acertar todas las de una categoría. Ayudas: trayectoria dibujada, mira con pines o sin ayuda; viento, dianas en movimiento y distancia configurables. Ratón y teclado, pantalla táctil y gafas VR (Meta Quest): se agarra la cuerda con la otra mano, se tira hacia atrás y se suelta, con vibración en los mandos.',
        tipoPreguntas: 'Opción múltiple (las de escribir se convierten en opciones) de cualquier materia, o categorías de palabras y números (los bancos del Ovni Abducción y categorías propias).',
        biblioteca: 'No necesita recursos: incluye las preguntas de PiKT y los bancos de categorías. También admite los recursos públicos del profesor.',
        multiplayer: 'Individual. Al acabar se puede enviar el informe al profesor con las preguntas o palabras falladas.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    MANSION_PITAGORICA: {
        descripcion: 'Escape room en 3D (también con gafas VR): el alumno explora una mansión, una pirámide o una nave, responde preguntas para abrir las puertas, recoge las pistas del código del candado y escapa evitando fantasmas y trampas ocultas que solo se ven con la linterna.',
        tipoPreguntas: 'Opción múltiple de cualquier materia. Recurso creado por el profesor.',
        biblioteca: 'Recursos de PiKT y de los profesores. Sin recurso: tablas, cuadrados, raíces y Pitágoras.',
        multiplayer: 'Individual. Ordenador, móvil o gafas de realidad virtual (Meta Quest).',
        materias: ['Universal', 'Matemáticas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    APAREJADOS: {
        descripcion: 'Juego de memoria y parejas: el alumno voltea tarjetas para emparejar conceptos relacionados (término-definición, imagen-palabra, pregunta-respuesta, etc.).',
        tipoPreguntas: 'Pares de conceptos relacionados (cualquier materia). Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Individual o por turnos.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    RULETA: {
        descripcion: 'Inspirado en "La Ruleta de la Suerte". Un panel oculta una frase o palabra que los alumnos deben descubrir letra a letra. Perfecto para vocabulario y expresiones.',
        tipoPreguntas: 'Frases, palabras o expresiones a descubrir. Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Sí, por turnos. Varios alumnos pueden jugar a la vez.',
        materias: ['Lengua y Literatura', 'Inglés', 'Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    WORDLE: {
        descripcion: 'Adivina la palabra oculta en 6 intentos. Cada intento te indica qué letras están en posición correcta (verde), en la palabra pero mal posición (amarillo) o no aparecen (gris).',
        tipoPreguntas: 'Palabras de vocabulario de cualquier materia. Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso con lista de palabras.',
        multiplayer: 'Individual.',
        materias: ['Lengua y Literatura', 'Inglés', 'Ciencias Sociales', 'Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    MATHLE: {
        descripcion: 'Versión matemática del Wordle. Adivina la ecuación matemática oculta en 6 intentos usando operaciones aritméticas y los colores como pista.',
        tipoPreguntas: 'Ecuaciones numéricas (solo números y operadores aritméticos).',
        biblioteca: 'Sí, incluye un desafío diario incorporado (código MATH) y soporte para recursos del profesor.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    THINKHOOT: {
        descripcion: 'Juego en vivo tipo Kahoot/Quizz: toda la clase responde a la vez y el ranking sale en la pantalla del profesor. Se puede jugar con móviles o tablets, con tarjetas impresas que lee la cámara (sin móviles), con el móvil del profe como cámara, con mandos micro:bit o en solitario.',
        tipoPreguntas: 'Opción múltiple en tiempo real. Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Sí, toda la clase a la vez (multijugador en tiempo real).',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    EAE: {
        descripcion: 'PictoTabú en vivo: un alumno dibuja o describe un concepto sin usar las palabras prohibidas, y el resto de la clase adivina. Gran dinamismo grupal.',
        tipoPreguntas: 'Conceptos o palabras para dibujar o describir. Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Sí, toda la clase participa en vivo (multijugador).',
        materias: ['Arte', 'Lengua y Literatura', 'Inglés', 'Universal'],
        etapas: ['ESO', 'Bachillerato'],
    },
    OLYMPICLIVE: {
        descripcion: 'Olimpiadas matemáticas en vivo: los alumnos compiten en minijuegos de cálculo mental para ganar medallas. Muy dinámico y motivador para la clase.',
        tipoPreguntas: 'Operaciones de cálculo mental y aritmética básica.',
        biblioteca: 'Sí, genera las operaciones automáticamente según nivel.',
        multiplayer: 'Sí, toda la clase a la vez (multijugador en tiempo real).',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    SOPA: {
        descripcion: 'Sopa de letras interactiva digital. Los alumnos localizan palabras relacionadas con un tema en una cuadrícula de letras. Clásico con formato digital.',
        tipoPreguntas: 'Lista de palabras a encontrar (vocabulario de cualquier tema). Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Individual.',
        materias: ['Universal', 'Lengua y Literatura', 'Inglés', 'Ciencias Sociales'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    AHORCADO: {
        descripcion: 'El clásico juego del ahorcado en versión digital. Adivina la palabra oculta letra a letra antes de que se complete el muñeco, con sonidos de acierto y fallo. Modos: 1 jugador (con o sin tiempo), contrarreloj (5 min adivinando todas las que puedas, con ranking) y duelo de 2 jugadores donde uno propone la palabra (20s) y el otro la adivina (10s por letra).',
        tipoPreguntas: 'Palabras de vocabulario de cualquier materia. Funciona con recursos de Wordle y Sopa de Letras, o con palabras aleatorias del diccionario.',
        biblioteca: 'Sí, genera palabras automáticamente del diccionario por idioma. También admite recursos del profesor.',
        multiplayer: 'Individual y duelo local de 2 jugadores (mejor de 5).',
        materias: ['Lengua y Literatura', 'Inglés', 'Ciencias Sociales', 'Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    STORYCUBES: {
        descripcion: 'Dados de imágenes para estimular la creatividad narrativa. El alumno lanza los dados virtuales y debe construir una historia usando las imágenes obtenidas.',
        tipoPreguntas: 'No hay preguntas. Es una actividad de expresión oral y escritura creativa libre.',
        biblioteca: 'Sí, incluye biblioteca propia de imágenes en los dados. Sin necesidad de recurso del profesor.',
        multiplayer: 'Sí, se puede usar en equipo o por turnos en clase.',
        materias: ['Lengua y Literatura', 'Inglés', 'Arte'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    PUZZLE_IMAGENES: {
        descripcion: 'Puzzle de imágenes: una foto se corta en piezas rectangulares que se desordenan. El alumno las recoloca intercambiándolas (toca dos piezas o arrástralas). Incluye 20 imágenes precargadas, cada una con 3 dificultades (6, 12 y 24 piezas). Optimizado para móvil.',
        tipoPreguntas: 'No hay preguntas. Es un juego visual de lógica y atención.',
        biblioteca: 'Sí, 20 puzzles precargados (Pi, fondo marino, Pikatron, Keyestudio y más). Sin necesidad de recurso del profesor.',
        multiplayer: 'Individual o por turnos en el mismo dispositivo (1 a 3 jugadores).',
        materias: ['Plástica', 'Lógica', 'Atención'],
        etapas: ['Infantil', 'Primaria', 'ESO'],
    },
    RETOS: {
        descripcion: 'Colección de puzzles y retos de pensamiento lógico: conectar puntos, laberintos, puzzles visuales y desafíos de razonamiento.',
        tipoPreguntas: 'Puzzles lógicos y visuales. No son preguntas de contenido curricular.',
        biblioteca: 'Sí, incluye biblioteca propia de retos y puzzles. Sin necesidad de recurso del profesor.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas', 'Tecnología'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    TRIVIAL: {
        descripcion: 'El clásico trivial adaptado al aula. Preguntas por categorías, tablero de juego y hasta 6 jugadores simultáneos. Perfecto para repasos temáticos.',
        tipoPreguntas: 'Opción múltiple organizada por categorías. Recurso creado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. Requiere recurso del profesor.',
        multiplayer: 'Sí, hasta 6 jugadores simultáneos (en el mismo dispositivo o en red).',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    CLIMBING: {
        descripcion: 'Portal de escalada (pikt.es/escalada) con varias actividades: un Trivial por categorías sobre escalada, el test cronometrado Who Knows? con ranking global, el envío de preguntas al banco y un simulador de fuerzas de una caída deportiva. Se abre en una pestaña nueva.',
        tipoPreguntas: 'Preguntas de escalada por categorías (selección múltiple, respuesta corta, rellenar el hueco y ordenar) en el Trivial y en Who Knows?. El simulador de caída no usa preguntas.',
        biblioteca: 'Sí, incluye el banco de preguntas de escalada. Los alumnos pueden enviar nuevas preguntas para que el profesor las revise y apruebe.',
        multiplayer: 'Trivial: hasta 6 jugadores en el mismo dispositivo. Who Knows?: individual con ranking global. Simulador: individual.',
        materias: ['Educación Física', 'Ciencias Naturales', 'Física'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    DUELO_PIRATAS_RECURSO: {
        descripcion: 'Duelo de barcos piratas para 2 jugadores usando cualquier recurso del aula. Cada jugada correcta dispara un cañonazo al barco rival. Admite respuesta múltiple, aparejados y pasapalabra.',
        tipoPreguntas: 'Cualquier recurso con código de acceso: opción múltiple, aparejados (genera opciones automáticamente) o pasapalabra (se escribe la respuesta). Los jugadores se turnan con preguntas distintas del mismo recurso.',
        biblioteca: 'No incluye biblioteca propia. Se carga un recurso con el código de acceso del profesor.',
        multiplayer: 'Sí, 2 jugadores en el mismo dispositivo.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    DUELO_PIRATAS: {
        descripcion: 'Duelo de barcos piratas para 2 jugadores en el mismo dispositivo. Cada jugador resuelve operaciones de cálculo y, al acertar, dispara un cañonazo: hay que sincronizar el ángulo del cañón para dar al barco enemigo. Gana quien hunde antes al rival.',
        tipoPreguntas: 'Operaciones de cálculo mental generadas al azar, de respuesta escrita.',
        biblioteca: 'No necesita recursos: las operaciones se generan automáticamente.',
        multiplayer: 'Sí, 2 jugadores en local (mismo dispositivo).',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    MATES_OAOA: {
        descripcion: 'Método OAOA para primaria con seis actividades manipulativas: Bloques de decenas y unidades, Monstruo comenúmeros (descomponer sumando o en factores), Regletas y restas (libre, retos y resta por comparación), Geoplano (figuras, perímetro y área), Estimar tamaños y precios, y Caminos flexibles, donde el alumno escribe su propia estrategia de cálculo.',
        tipoPreguntas: 'Manipulación visual y retos por niveles: descomposiciones, construcción de figuras en el geoplano, estimaciones con deslizador (nota de 0 a 100) y respuestas escritas.',
        biblioteca: 'No necesita recursos: todas las actividades y retos vienen incluidos.',
        multiplayer: 'Individual. Al final se envía al profesor un único informe con el resumen de todas las actividades.',
        materias: ['Matemáticas'],
        etapas: ['Primaria'],
    },
    FERIA_MATES: {
        descripcion: 'Feria del Cálculo: operaciones contrarreloj al estilo OAOA. Tres modos: Globos (individual), Dual (2 jugadores) y Tirón de cuerda. Se eligen el tipo de números y las operaciones, y el tiempo por pregunta.',
        tipoPreguntas: 'Operaciones generadas al azar: sumas, restas, multiplicaciones y divisiones con naturales, decimales, negativos o fracciones.',
        biblioteca: 'No necesita recursos: las operaciones se generan automáticamente. El profesor puede compartir un reto por enlace con la configuración ya fijada.',
        multiplayer: 'Individual (Globos) o 2 jugadores en el mismo dispositivo (Dual y Tirón de cuerda).',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    PATIO_JUEGOS: {
        descripcion: 'Patio de Juegos: juegos de Primaria para jugar en clase, con los Garabatos como mascotas. Se elige el curso (1º a 6º) y el juego de Matemáticas (sumas y restas, tablas de multiplicar, el número escondido, divisiones, series numéricas, mayor/menor/igual), Lengua (cuenta las sílabas, letras dudosas, la sílaba fuerte, agudas/llanas/esdrújulas, ¿lleva tilde?, clases de palabras, sinónimos y antónimos), Ciencias Naturales (partes del cuerpo, los cinco sentidos, seres vivos, tipos de animales, las plantas, aparatos del cuerpo) o Geografía e Historia (el paso del tiempo, el paisaje, puntos cardinales, el mundo y España, comunidades autónomas, edades de la historia con personajes conocidos, los romanos y números romanos, la Edad Media). La dificultad se adapta al curso. Cada juego genera también una ficha para imprimir o guardar en PDF, con hoja de soluciones.',
        tipoPreguntas: 'Preguntas de 2 a 4 opciones generadas al momento según el curso: nunca se acaban.',
        biblioteca: 'No necesita recursos. En «Mi camino» el alumno recorre 5 paradas, gana estrellas y envía su resultado al profesor con su código.',
        multiplayer: 'Mi camino (un alumno: 5 paradas con estrellas), Carrera en la pizarra (2, 3 o 4 alumnos a la vez, cada uno en su carril, multitáctil) y Toda la clase (equipos por turnos o la clase contra el Rey Garabato).',
        materias: ['Matemáticas', 'Lengua y Literatura', 'Ciencias Naturales', 'Ciencias Sociales', 'Geografía', 'Historia'],
        etapas: ['Primaria'],
    },
    DIVISIBILIDAD: {
        descripcion: 'Divisibilidad para la pizarra digital: Criba de Eratóstenes para marcar primos y múltiplos a mano, y juegos de Encuentra los primos, Múltiplos (del 2 al 12), Divisores de números grandes, Tabla del 100 con divisores y Descubre primos, cuadrados y pares con fichas arrastrables.',
        tipoPreguntas: 'Marcar números en tablas, juegos contrarreloj (100 s) y clasificar fichas: primo o compuesto, cuadrado perfecto, par o impar.',
        biblioteca: 'No necesita recursos: los números se generan al azar. Incluye ficha imprimible de divisibilidad.',
        multiplayer: 'Individual, o en gran grupo proyectado en la pizarra. Los resultados se pueden enviar al profesor.',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    MENSEKI: {
        descripcion: 'Menseki (laberintos de áreas) con modo 🧊 Volúmenes 3D: figuras hechas de rectángulos con algunas áreas y lados conocidos. Hay que encadenar divisiones, sumas, restas y proporciones para hallar el área o el lado que falta. Dibujo no a escala, con lápiz y borrador para anotar encima en la pizarra digital. En el modo 3D son prismas que se giran y se separan, y se calcula el volumen, el área de una cara o una arista.',
        tipoPreguntas: 'Áreas, volúmenes y longitudes desconocidas (cm, cm² o cm³) con números enteros: misma altura, misma base, restar partes, juntar rectángulos y razones entre áreas.',
        biblioteca: '30 retos fijos (15 de Primaria y 15 de Secundaria) con dificultad de 1 a 5 estrellas, pista y solución paso a paso, más un generador de retos nuevos al azar (fácil, media, difícil) que siempre tienen solución con números enteros. En 3D, 20 retos (10 de Primaria y 10 de Secundaria) en tres grados: Fácil, Medio y Difícil. Fichas PDF con varios retos por página y hoja de soluciones. También está en Pizarras verticales y en Geometrix.',
        multiplayer: 'Individual, o en gran grupo proyectado en la PDI. El progreso se guarda en el dispositivo, sin registro.',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    GEO_PERIMETRO_AREA: {
        descripcion: 'Perímetros y áreas en una cuadrícula: el alumno pinta losas para formar el área y pone vallas en los bordes para el perímetro. Tiene un modo con diagonales para trabajar triángulos y medias losas.',
        tipoPreguntas: 'Misiones por estrellas: perímetro exacto, área exacta, varias figuras distintas con la misma medida, área y perímetro a la vez, cuadrados perfectos y retos imposibles que hay que detectar.',
        biblioteca: 'No necesita recursos: las misiones vienen incluidas. Incluye ficha imprimible de geometría.',
        multiplayer: 'Individual. Los resultados se pueden enviar al profesor.',
        materias: ['Matemáticas'],
        etapas: ['Primaria'],
    },
    GEO_VISOR_POLIEDROS: {
        descripcion: 'Visor 3D de poliedros: se gira la figura arrastrando y se tocan sus vértices, aristas y caras para contarlos y comprobar la fórmula de Euler (V − A + C = 2). También muestra el desarrollo plano de cada poliedro.',
        tipoPreguntas: 'No hay preguntas: es una herramienta de exploración y conteo.',
        biblioteca: 'Incluye una colección de poliedros (los mismos que la Sala de Geometría 3D).',
        multiplayer: 'Individual, o en gran grupo proyectado en la pizarra.',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    GEO_UNIDADES: {
        descripcion: 'Cambio de unidades con explicaciones visuales: la escalera de unidades para contar saltos, los factores de conversión con las unidades que se tachan, termómetros °C/K/°F, grados y radianes en el círculo, y la tabla volumen ↔ capacidad. También está en Física y Química y en Geometrix.',
        tipoPreguntas: 'Conversiones de longitud, masa, capacidad, superficie, volumen, tiempo, ángulos, temperatura, velocidad, densidad, presión, energía y potencia; formas complejas e incomplejas; ¿qué es mayor?; problemas en los que hay que pasar todo a la misma unidad para operar.',
        biblioteca: 'No necesita recursos: los ejercicios se generan al azar por magnitud, nivel (Primaria, ESO, Bachillerato) y método (saltos, factores o libre). Fichas PDF con la escalera dibujada, con factores de conversión o el ejercicio típico, y soluciones paso a paso.',
        multiplayer: 'Individual (con envío al profesor), tirón de cuerda por equipos (también con mandos micro:bit) e Invasión Pi con las magnitudes elegidas.',
        materias: ['Matemáticas', 'Física y Química'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    GEOMETRIA_PRIMARIA: {
        descripcion: 'Zona de geometría de primaria con dos apps: Perímetros y Áreas en cuadrícula, y el visor 3D de poliedros con la fórmula de Euler.',
        tipoPreguntas: 'Misiones de construcción en cuadrícula y exploración de poliedros en 3D.',
        biblioteca: 'No necesita recursos: todo viene incluido.',
        multiplayer: 'Individual, o proyectado en la pizarra.',
        materias: ['Matemáticas'],
        etapas: ['Primaria'],
    },
    PRIMARIA_MW: {
        descripcion: 'Zona de matemáticas para primaria dentro de Math World. Reúne el Método OAOA (bloques de decenas y unidades, monstruo comenúmeros, regletas, geoplano y caminos flexibles), la Feria del Cálculo, Dinero (billetes, monedas, la vuelta, IVA y rebajas), Fracciones, Divisibilidad (primos, múltiplos, divisores y criba de Eratóstenes) y Geometría (perímetros y áreas en cuadrícula y poliedros 3D con la fórmula de Euler). También da acceso a las fichas imprimibles de primaria.',
        tipoPreguntas: 'Según la app: manipulación visual, operaciones contrarreloj, ejercicios de respuesta escrita y retos de construcción en cuadrícula.',
        biblioteca: 'No necesita recursos: los ejercicios se generan automáticamente.',
        multiplayer: 'Individual en la mayoría; Fracciones incluye tirón de cuerda por equipos.',
        materias: ['Matemáticas'],
        etapas: ['Primaria'],
    },
    // Herramientas
    SINTAXIS: {
        descripcion: 'Herramienta de Lengua con cuatro bloques: SINTAXIS (marcar sujeto, predicado y complementos, en español, francés y catalán), ORTOGRAFÍA (agudas/llanas/esdrújulas, sílaba tónica, ¿lleva tilde?, letras dudosas b/v, g/j, h, ll/y, c/cc, c/z, m/n, r/rr), MORFOLOGÍA (frases generadas al infinito para cazar sustantivos, verbos, adjetivos, determinantes, pronombres, preposiciones, conjunciones y adverbios, y clasificar sus tipos) y SEMÁNTICA Y LÉXICO (sinónimos, antónimos, emparejar a contrarreloj, campos semánticos, familias de palabras, refranes y frases hechas, ruleta de campos para toda la clase).',
        tipoPreguntas: 'Opción múltiple, completar el hueco, tocar palabras en una frase, emparejar y análisis sintáctico. Cada pregunta corregida muestra la regla o la explicación.',
        biblioteca: 'Sí: bancos propios de palabras, refranes y campos semánticos, generador automático de frases etiquetadas y biblioteca de frases de sintaxis (el profesor puede añadir las suyas).',
        multiplayer: 'Práctica individual (con envío al profesor), contrarreloj y competición por equipos con tirón de cuerda. Sintaxis tiene además modo en vivo.',
        materias: ['Lengua y Literatura'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    MATH_WORLD_PORTAL: {
        descripcion: 'Portal de acceso a todas las herramientas matemáticas avanzadas: Geometrix, Ecuaciones, Funciones, Geometría Analítica, Álgebra, Estadística y Probabilidad.',
        tipoPreguntas: 'Varía según la herramienta seleccionada dentro del portal.',
        biblioteca: 'Sí, cada herramienta genera ejercicios y ejemplos automáticamente.',
        multiplayer: 'Individual (herramientas de trabajo personal).',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    LISTENING: {
        descripcion: 'Comprensión oral en inglés y francés. El alumno escucha un audio de un minuto y completa los huecos del texto, que va apareciendo al ritmo de la grabación. La velocidad de reproducción se puede bajar (x0.5) para los que necesitan más tiempo.',
        tipoPreguntas: 'Huecos en la transcripción: escribir la palabra u opción múltiple (4 opciones). 7 huecos por tema.',
        biblioteca: 'Biblioteca propia: 95 temas en inglés (Listen a Minute) y temas en francés por nivel (A1-A2, B1). Además, «De profesores»: listenings creados por docentes en 7 idiomas, con preguntas de comprensión y huecos. El profesor genera el texto con su IA (prompt incluido), lo pega y la web graba el audio con voces neuronales.',
        multiplayer: 'Individual o sala en vivo: el profesor proyecta el audio, los alumnos responden desde su dispositivo y pueden entrar escaneando un QR.',
        materias: ['Inglés', 'Francés', 'Lengua Extranjera'],
        etapas: ['ESO', 'Bachillerato'],
    },
    ETIQUETAS: {
        descripcion: 'El alumno arrastra etiquetas y las coloca en la posición correcta sobre una imagen o diagrama. Ideal para anatomía, mapas, circuitos, células y mucho más.',
        tipoPreguntas: 'Identificación de partes o estructuras en imágenes. El profesor sube la imagen y define las etiquetas.',
        biblioteca: 'No incluye biblioteca propia. El profesor crea el recurso con imagen y etiquetas.',
        multiplayer: 'Individual.',
        materias: ['Ciencias Naturales', 'Biología', 'Geografía', 'Tecnología', 'Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    QUESTION_SENDER: {
        descripcion: 'Herramienta de comunicación inversa: los alumnos envían preguntas al profesor directamente. El profesor puede convertirlas en un juego o recurso en tiempo real.',
        tipoPreguntas: 'Cualquier tipo de pregunta que el alumno quiera formular al profesor.',
        biblioteca: 'No aplica.',
        multiplayer: 'Toda la clase puede enviar preguntas simultáneamente.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    OMNINTERACTIVE: {
        descripcion: 'Visor de contenido educativo enriquecido e interactivo. Permite explorar documentos, libros digitales y contenidos didácticos con elementos multimedia integrados.',
        tipoPreguntas: 'No hay preguntas tradicionales. Es un recurso de presentación y exploración de contenido.',
        biblioteca: 'Sí, incluye acceso a contenidos educativos propios.',
        multiplayer: 'Individual (o proyección para toda la clase).',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    VIDEOQUIZZ: {
        descripcion: 'Reproduce vídeos de YouTube con preguntas intercaladas en momentos específicos. Los alumnos deben responder para que el vídeo continúe, asegurando la atención.',
        tipoPreguntas: 'Opción múltiple sincronizada con puntos del vídeo. Configurado por el profesor.',
        biblioteca: 'No incluye biblioteca propia. El profesor configura el vídeo y las preguntas.',
        multiplayer: 'Individual (o proyección colectiva).',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato', 'FP'],
    },
    FUNCIONES_EJECUTIVAS: {
        descripcion: 'Ejercicios digitales para trabajar las funciones ejecutivas: atención sostenida, memoria de trabajo, inhibición y planificación. Pensado para atención a la diversidad.',
        tipoPreguntas: 'Ejercicios cognitivos, no preguntas curriculares. Secuencias, patrones, memoria visual.',
        biblioteca: 'Sí, incluye biblioteca propia de ejercicios graduados por dificultad.',
        multiplayer: 'Individual.',
        materias: ['Orientación', 'Atención a la Diversidad'],
        etapas: ['Primaria', 'ESO'],
    },
    IRREGULAR_VERBS: {
        descripcion: 'Test interactivo de verbos irregulares en inglés. El alumno practica las tres formas (infinitivo, pasado simple, participio) con retroalimentación inmediata y puntuación.',
        tipoPreguntas: 'Verbos irregulares inglés: dado el infinitivo, completar pasado y participio (o viceversa).',
        biblioteca: 'Sí, incluye la lista completa de verbos irregulares del inglés clasificados por frecuencia y dificultad.',
        multiplayer: 'Individual.',
        materias: ['Inglés', 'Lengua Extranjera'],
        etapas: ['ESO', 'Bachillerato'],
    },
    ROBOTICA_BLOQUES: {
        descripcion: 'Entorno de programación por bloques unificado para tres placas educativas: BBC Micro:bit V2 (MicroPython), CyberPi/mBot2 (Python con la librería cyberpi) y Arduino Uno/Nano (C++). Genera el código en tiempo real, conecta la placa por USB (Web Serial) y envía el programa al REPL o intercambia datos por el puerto serie.',
        tipoPreguntas: 'No hay preguntas. Es una herramienta de programación y robótica educativa.',
        biblioteca: 'No aplica. Incluye bloques propios para cada placa (matriz LED, pantalla, pines digitales, esperas) más los bloques estándar de lógica, bucles, matemáticas y texto.',
        multiplayer: 'Individual (cada alumno con su placa) o proyección para toda la clase.',
        materias: ['Tecnología', 'Informática', 'Robótica'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    SOLAR_SYSTEM: {
        descripcion: 'Tour 3D guiado por el sistema solar con narración por voz, música de fondo personalizable y escena comparativa de tamaños planetarios. El profesor puede personalizar cada planeta.',
        tipoPreguntas: 'No hay preguntas. Es un recurso audiovisual de presentación y exploración espacial.',
        biblioteca: 'Sí, incluye información de todos los planetas del sistema solar, personalizable por el profesor.',
        multiplayer: 'Individual o proyección para toda la clase.',
        materias: ['Ciencias Naturales', 'Física'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    MUSICA: {
        descripcion: 'Herramienta interactiva de música para el aula: teoría musical, lectura de notas, instrumentos, escucha activa y actividades de expresión musical.',
        tipoPreguntas: 'Actividades musicales variadas: identificar notas, ritmos, instrumentos.',
        biblioteca: 'Sí, incluye biblioteca propia de teoría musical y ejercicios auditivos.',
        multiplayer: 'Individual (o proyección para toda la clase).',
        materias: ['Música'],
        etapas: ['Primaria', 'ESO'],
    },
    GEOGRAFIA: {
        descripcion: 'Herramienta interactiva de geografía con mapas mundiales y de España. Incluye países, capitales, ríos, mares, montañas, comunidades autónomas y modo quiz.',
        tipoPreguntas: 'Identificación de elementos en mapas, capitales, geografía física y política, con modo quiz integrado.',
        biblioteca: 'Sí, base de datos completa de geografía mundial y española.',
        multiplayer: 'Individual.',
        materias: ['Geografía', 'Ciencias Sociales'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    IMPERIOS: {
        descripcion: 'Juego en dos fases sobre los grandes imperios y civilizaciones de la Historia (Egipto, Roma, Inca, Mongol, Otomano, Británico...). Fase 1: localiza en el mapa mundial los países actuales que abarcó el imperio. Fase 2: responde preguntas sobre su época, religión, aportes, auge y caída.',
        tipoPreguntas: 'Localización de países en el mapa (selección múltiple) y preguntas de opción múltiple sobre cada imperio.',
        biblioteca: 'Sí, 20 imperios ordenados por relevancia histórica, con sus países y preguntas incluidas.',
        multiplayer: 'Individual. Permite enviar el resultado al profesor y guardarlo en el dispositivo.',
        materias: ['Historia', 'Geografía', 'Ciencias Sociales'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    ORIENTACION: {
        descripcion: 'Carreras de orientación al aire libre con el GPS del móvil. El profesor coloca la salida y las balizas en el patio o en el parque (de pie en cada sitio con «Baliza donde estoy», o tocando el mapa satélite) y elige cómo se juega: 🧭 sin mapa con indicaciones de Norte/Sur/Este/Oeste y metros, 📐 sin mapa con rumbos en grados y la brújula del móvil, o 🗺️ con las balizas en el mapa (satélite, callejero o topográfico, en orden o libre). La baliza se valida sola por GPS o con el código impreso, y puede llevar una pregunta. Genera imprimibles: mapa, mapa mudo, hojas de ruta por cardinales y por rumbos, tarjeta de control, balizas para colgar y solucionario.',
        tipoPreguntas: 'Orientación espacial (puntos cardinales, rumbos, distancias, escala) y, opcionalmente, una pregunta de respuesta corta en cada baliza.',
        biblioteca: 'No: cada profesor crea sus carreras en su centro. Se comparten con un código de 6 letras o un QR.',
        multiplayer: 'Individual o por equipos, cada uno con su móvil. Resultado (balizas, tiempo, preguntas) al profesor y en «Mis registros».',
        materias: ['Educación Física', 'Geografía', 'Matemáticas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    PHISHING: {
        descripcion: 'Test de concienciación sobre phishing con dos versiones: 🎒 alumnos (12 mensajes: cuenta del instituto, Instagram, Roblox, WhatsApp, SMS…) y 🍎 profes (13 mensajes: fraude del «director», Microsoft 365, justificantes con adjuntos peligrosos, Hacienda, facturas con macros, buzón de voz…). Los mensajes parecen reales: cliente de correo con los detalles del remitente («responder a», «enviado por», «firmado por») y adjuntos, navegador con barra de direcciones y móvil con SMS, WhatsApp e Instagram. Al pasar el ratón por enlaces y adjuntos se ve adónde llevan; al responder se marcan las pistas en el propio mensaje con un consejo. Termina con el repaso y las 5 reglas de oro. Enlaces directos: /phishing/alumnos y /phishing/profes.',
        tipoPreguntas: 'Clasificar mensajes: ¿phishing o legítimo?, con explicación de cada pista.',
        biblioteca: 'Sí: 25 escenarios preparados por Pikt (12 para alumnos y 13 para profes), en orden aleatorio. Personas y centros inventados.',
        multiplayer: 'Individual. Se guarda en «Mis registros» y se puede enviar al profesor con su código: en Informes juegos todos los resultados (alumnos y profes) aparecen juntos en una sola tarjeta con medias, mensajes que más engañan y CSV. Enlace con el código ya puesto: /phishing/alumnos?codigo=TUCODIGO.',
        materias: ['Tecnología', 'Digitalización', 'Tutoría', 'Formación del profesorado'],
        etapas: ['Primaria', 'ESO', 'Bachillerato', 'Profesorado'],
    },
    RETO_SEMANA: {
        descripcion: 'Cada semana, un juego o herramienta de Pikt con la misma configuración para todos y un ranking público con la mejor puntuación de cada jugador. Se juega desde el enlace (con o sin cuenta), al terminar se envía la puntuación con un alias y una contraseña, se puede repetir para mejorar la marca y al acabar la semana se anuncian los ganadores en Instagram. Ranking en directo, cuenta atrás y podio de los retos anteriores.',
        tipoPreguntas: 'Las del juego elegido cada semana (cálculo mental, Pasapalabra, Burbujas, ecuaciones, geografía…).',
        biblioteca: 'Un reto nuevo cada semana propuesto por Pikt.',
        multiplayer: 'Abierto a todo el mundo: ranking público por alias, cuenta la mejor puntuación de cada uno.',
        materias: ['Todas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    CORRECTOR: {
        descripcion: 'Corrige exámenes tipo test con la cámara del móvil, sin IA y sin subir fotos. Imprime la hoja de respuestas (hasta 50 preguntas, A-B, A-C, A-D o A-E; vale una fotocopia para toda la clase o una hoja por alumno con su nombre), los alumnos rellenan su nº de lista y los círculos, y al enfocar cada hoja sale la nota al momento con los aciertos en verde y los fallos en rojo. La clave se pone a mano, escaneando tu hoja rellenada o sacándola de un recurso (y entonces imprime también el examen con las preguntas). Detecta respuestas en blanco y dobles marcas, permite restar por fallo y da el % de aciertos de cada pregunta.',
        tipoPreguntas: 'Preguntas tipo test de 2 a 5 opciones (A-E), escritas por el profesor o sacadas de un recurso de opción múltiple.',
        biblioteca: 'Opcional: las preguntas y la clave pueden salir de tus recursos o de los públicos.',
        multiplayer: 'Toda la clase: el profesor escanea las hojas. Resultados en tabla, CSV para Excel y guardado en Informes con el código del profesor.',
        materias: ['Todas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato', 'FP'],
    },
    AVATAR_CUERPO: {
        descripcion: 'Avatares 3D que copian en tiempo real los movimientos del cuerpo que ve la webcam (brazos, codos, piernas, tronco y cabeza), como un espejo. Modos: «Espejo» (libre, 1 o 2 personas), «Imita la postura» (colocarse como una silueta), «Imita a tu compañero» (por turnos, el líder hace una postura y el otro la copia) y «Coreografía» (seguir pasos al ritmo de la música, tipo Just Dance: ¡PERFECTO!, ¡GENIAL!, BIEN o FALLO y rachas). Lateralidad, esquema corporal, expresión corporal y Educación Física. El reconocimiento del cuerpo (MediaPipe) se hace en el propio navegador: no se envía ninguna imagen.',
        tipoPreguntas: 'Sin preguntas: posturas corporales (brazos en cruz, letra Y, mano derecha/izquierda arriba, robot… y, con el cuerpo entero, estrella, rodilla arriba y sentadilla) y coreografías generadas al azar (tranquila o movida).',
        biblioteca: '13 posturas incluidas, coreografías nuevas en cada partida con música sintetizada; el avatar se puede personalizar (piel, pelo, ropa).',
        multiplayer: '1 o 2 jugadores a la vez delante de la cámara (uno a cada lado, a 2-3 m): marcador para cada uno con puntos animados. El resultado se guarda en «Mis registros».',
        materias: ['Educación Física', 'Universal'],
        etapas: ['Infantil', 'Primaria', 'ESO'],
    },
    QUIZ_MANOS: {
        descripcion: 'Quiz que se responde con la mano delante de la webcam: levantar 1, 2, 3 o 4 dedos (sin el pulgar) y mantenerlos un segundo elige la opción A, B, C o D. El reconocimiento de manos (MediaPipe) se hace en el propio navegador: no se envía ninguna imagen. También se abre desde la Pizarra temática, donde el botón «✋ Mano» permite manejar la pizarra a distancia (mover un cursor y hacer clic o dibujar juntando pulgar e índice).',
        tipoPreguntas: 'Opción múltiple (2-4 opciones): tablas de multiplicar, sumas y restas generadas al azar, preguntas propias escritas en el momento o cualquier recurso con preguntas de opción múltiple.',
        biblioteca: 'Sí: generadores de tablas y sumas/restas + recursos públicos y propios.',
        multiplayer: '1 jugador, o 2 jugadores a la vez (cada uno a un lado de la cámara). Puntos por acierto y rapidez; el resultado se guarda en «Mis registros».',
        materias: ['Universal', 'Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    IDIOMAS: {
        descripcion: 'Todas las herramientas de idiomas en un solo sitio: Listening (inglés y francés, también los del profesor), Irregular Verbs, Bingo de vocabulario, Enigmic, VaniLa, ¿Quién es quién? histórico y juegos con preguntas, junto con los recursos de idiomas creados por el profesorado.',
        tipoPreguntas: 'Comprensión oral, verbos irregulares, vocabulario, lógica y preguntas de los recursos.',
        biblioteca: 'Audios de PiKT + recursos de idiomas de la biblioteca pública.',
        multiplayer: 'Según la herramienta (varias tienen modo por equipos o en vivo).',
        materias: ['Inglés', 'Francés', 'Idiomas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    BANCO_RECURSOS: {
        descripcion: 'Banco de recursos del profesorado: materiales enlazados por otros profes (Drive, webs, vídeos, presentaciones…) etiquetados por materia, curso y tipo, con contador de aperturas y «me gusta» para que los más útiles salgan primero; cada enlace se comprueba al subirlo. Incluye además el catálogo de TODAS las fichas en PDF que se pueden generar en PiKT (matemáticas, lengua, biología, geografía, música, lógica), con números nuevos cada vez y hoja de soluciones.',
        tipoPreguntas: 'Recursos enlazados y fichas imprimibles generadas automáticamente.',
        biblioteca: 'Recursos compartidos por el profesorado (públicos o solo para profesores) + generadores de fichas de PiKT.',
        multiplayer: 'No aplica: se comparte por enlace (/banco, /banco/nuevo, /banco/fichas).',
        materias: ['Universal'],
        etapas: ['Infantil', 'Primaria', 'ESO', 'Bachillerato', 'FP'],
    },
    PIZARRA_TEMATICA: {
        descripcion: 'Pizarra temática con modos General, Música, Geografía y Animación. Dibuja a mano, formas, texto e imágenes en hasta 5 capas, inserta imágenes del banco (vehículos, planetas, anatomía…), y anima cualquier elemento haciéndolo seguir un camino con giro, tiempo, bucle y sonido. Es la misma pizarra que hay dentro de Gestión de Aula. Se puede compartir en tiempo real.',
        tipoPreguntas: 'Herramienta de dibujo y animación por capas; sin preguntas.',
        biblioteca: 'Banco de imágenes propio (vehículos, personajes, sistema solar, euros, anatomía) + sonidos.',
        multiplayer: 'Pizarra compartida en tiempo real (ver/editar por código).',
        materias: ['Universal', 'Plástica', 'Música', 'Geografía'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    DINAMICAS_AULA: {
        descripcion: 'Bingo con locutor y diez dinámicas activas para orquestar desde la PDI, basadas en ideas de @myteachingexperience: piedra, papel o tijera por niveles, baila-para-y-habla, luz roja/luz verde, citas rápidas, mímica y frase, Kaboom, reto de los 10 sobres, la silla caliente, lanza y habla (dado y ruleta de frase) y tablero sorpresa. PiKT marca los tiempos con avisos sonoros, los turnos, las rotaciones de parejas y el marcador de cada equipo.',
        tipoPreguntas: 'Preguntas para conversar, estructuras gramaticales, palabras para mímica o definición y retos con solución. Contenido listo para Inglés, Francés, Lengua, Matemáticas, Ciencias y Geografía e Historia, editable por el profesor.',
        biblioteca: 'Sí, un banco por materia que el profesor puede sustituir por el suyo (se guarda en el dispositivo).',
        multiplayer: 'Toda la clase en el aula: parejas que cambian, dos filas, equipos (2-8) o grupos pequeños; sorteo con la lista de clase. Fichas en PDF: ficha del profesor con QR, una ficha por equipo/alumno y tarjetas recortables (palitos de Kaboom, sobres, dado para montar). Cada sesión se guarda en «Mis registros».',
        materias: ['Universal', 'Idiomas', 'Lengua', 'Matemáticas', 'Tutoría'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    QUIEN_ES_QUIEN: {
        descripcion: 'Dinámica para conocerse en clase en dos fases. Fase 1: cada alumno rellena un formulario (nombre, nº de hermanos, deporte, comida, lugar más lejano, película/serie favorita y una frase que le define), que se guarda por código de profesor y grupo. Fase 2: juego de "unir con líneas" por rondas donde hay que adivinar qué respuesta corresponde a cada compañero. El profesor tiene un panel para ver la tabla, gestionar los grupos y borrar los datos.',
        tipoPreguntas: 'Emparejar nombres con respuestas (deporte, hermanos, comida, lugar, película, frase) uniendo con líneas; las respuestas repetidas se agrupan.',
        biblioteca: 'No. Los datos los generan los propios alumnos con el formulario (colección clase_alumnos).',
        multiplayer: 'Colaborativo de aula: los alumnos rellenan sus datos y se juega en grupo. El profesor gestiona desde su panel.',
        materias: ['Tutoría', 'Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    QUIEN_HISTORICO: {
        descripcion: 'Juego de deducción sobre personajes históricos (mandatarios y líderes, artistas y científicos). Hay un personaje secreto y el juego revela pistas una a una, en orden aleatorio (época, país, campo y datos curiosos); el jugador va descartando hasta adivinar quién es. Modos: al azar, elegir el personaje o crear uno propio con tus pistas. TAMBIÉN SIRVE PARA TRABAJAR IDIOMAS: la interfaz y las pistas están disponibles en español, inglés, francés y catalán, ideal para practicar comprensión lectora en la lengua que se estudia.',
        tipoPreguntas: 'Deducción por descarte a partir de pistas sobre 120 personajes históricos (40 mandatarios, 40 artistas, 40 científicos). Disponible en es/en/fr/ca.',
        biblioteca: 'Sí, base de datos incluida de 120 personajes con fotos, época, país y datos curiosos. Se puede jugar por categoría o mezclados, y crear personajes propios.',
        multiplayer: 'Individual.',
        materias: ['Historia', 'Ciencias Sociales', 'Cultura general', 'Idiomas', 'Inglés', 'Francés', 'Catalán'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    BIOLOGIA: {
        descripcion: 'Herramienta interactiva de biología: anatomía humana, célula, ecosistemas, reino animal y vegetal, genética y clasificación de seres vivos.',
        tipoPreguntas: 'Identificación de estructuras, completar etiquetas, quiz de conceptos biológicos.',
        biblioteca: 'Sí, biblioteca propia de contenidos de biología organizados por temas.',
        multiplayer: 'Individual.',
        materias: ['Biología', 'Ciencias Naturales'],
        etapas: ['ESO', 'Bachillerato'],
    },
    GESTION_AULA: {
        descripcion: 'Suite de herramientas de gestión del aula: temporizador, ruleta de nombres aleatoria, creador de grupos, semáforo de comportamiento, pizarra y más.',
        tipoPreguntas: 'No hay preguntas. Es una herramienta de gestión y organización docente.',
        biblioteca: 'No aplica.',
        multiplayer: 'Herramienta docente para toda la clase.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    PRUEBAS_OFICIALES: {
        descripcion: 'Las pruebas oficiales en un solo sitio: 📋 Evaluación de diagnóstico de Aragón (4.º de Primaria y 2.º de ESO, Matemáticas y Lengua con audios), 🌍 ítems liberados de PISA de Matemáticas (4.º ESO) y 🎓 la PAU / EvAU de Aragón de todas las asignaturas. Cada prueba va por partes: se practica con corrección y explicación paso a paso, se proyecta, se comparten una o varias partes con los alumnos por enlace y se imprime en PDF con la cabecera del centro y las soluciones.',
        tipoPreguntas: 'Las de las pruebas reales: elección múltiple, huecos, verdadero/falso, elegir opciones… (diagnóstico y PISA) y ejercicios de desarrollo con soluciones y criterios (PAU).',
        biblioteca: 'Sí: pruebas de diagnóstico 2023-24 a 2025-26, PISA (INEE) y PAU 2025, 2026 y modelos 2027.',
        multiplayer: 'Por enlace: los alumnos hacen las partes compartidas sin iniciar sesión y envían el resultado con el código del profesor.',
        materias: ['Matemáticas', 'Lengua', 'Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    CENTRO_PDF: {
        descripcion: 'Todos los generadores de PDF de PiKT en un solo sitio, ordenados por lo que necesitas: 📝 fichas de ejercicios nuevas cada vez (Matemáticas, Lengua, Biología, Geografía, Música, Lógica), 🎮 tus preguntas en papel eligiendo la estética (clásica con rosco, test, sopa de letras, unir con flechas… o arcade de Invasión Pi en papel o pantalla negra), 🎲 las fichas de cada juego con su estilo propio (Ovni, Escape Room de terror, puzzle recortable, Física, cuerpo humano…) y 🏫 documentos de aula (plano de clase, cartas personalizadas, mapas del INE, informes). Con buscador para encontrar lo que buscas sin conocer las herramientas.',
        tipoPreguntas: 'Las de cada generador: ejercicios generados al azar con soluciones, o las preguntas de tus recursos.',
        biblioteca: 'Sí: colecciones de fichas listas por etapa y curso, fichas compartidas por otros profes y recursos públicos.',
        multiplayer: 'No aplica. Muchas fichas llevan QR y código para jugar después en clase con las mismas preguntas.',
        materias: ['Universal'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    PLASTICA: {
        descripcion: 'Reúne las herramientas de dibujo: Dibujo técnico (escuadra, cartabón, regla y compás que se mueven y se apoyan unos en otros, con explicación paso a paso de paralelas, perpendiculares, mediatriz, bisectriz, Tales, circuncentro, baricentro, ortocentro e incentro) y Vistas diédricas (planta, alzado y perfil de piezas en 3D).',
        tipoPreguntas: 'Retos de construcción autocorregidos en Dibujo técnico y ejercicios de vistas diédricas.',
        biblioteca: 'No necesita recursos: figuras generadas al azar y biblioteca de piezas 3D.',
        multiplayer: 'Individual, con envío al profesor (Dibujo técnico).',
        materias: ['Plástica', 'Tecnología', 'Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    VISTAS_DIDRICAS: {
        descripcion: 'Visualizador interactivo de vistas diédricas (planta, alzado, perfil). El alumno practica la lectura y el dibujo de vistas ortogonales de objetos 3D. Incluye un constructor de cubos en 3D (con la ficha o el PDF del ejercicio al lado) y un modo para pintar las tres vistas de una figura que se puede girar.',
        tipoPreguntas: 'Identificación de vistas diédricas de sólidos 3D y ejercicios de representación.',
        biblioteca: 'Sí, incluye biblioteca de modelos 3D y ejercicios de vistas.',
        multiplayer: 'Individual.',
        materias: ['Tecnología', 'Dibujo Técnico', 'Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    SIMULADORES_FISICA: {
        descripcion: 'Colección de 13 simuladores interactivos de Física y Química: caída libre, plano inclinado, tiro parabólico, péndulo, colisiones, Ley de Ohm, sistema solar, eclipse, caída en escalada, átomos, enlace de moléculas, ajuste de reacciones y Ley de Gay-Lussac. Se cambian las variables y se observa el resultado.',
        tipoPreguntas: 'La mayoría incluyen un test. Con 🧮 Problemas se generan problemas con números nuevos y solución paso a paso, y con 🖨️ Ficha PDF una ficha editable con teoría, actividades, test y problemas.',
        biblioteca: 'Sí, 13 simuladores listos para usar, más un banco de problemas por temas al que puedes añadir los tuyos.',
        multiplayer: 'Individual (o proyección para toda la clase).',
        materias: ['Física', 'Ciencias Naturales'],
        etapas: ['ESO', 'Bachillerato'],
    },
    MINIAPP_CREATOR: {
        descripcion: 'Editor de mini-aplicaciones interactivas con asistencia de IA. El alumno o el docente describe una idea y la IA genera el código HTML/JS; se puede probar, guardar y compartir como URL.',
        tipoPreguntas: 'No hay preguntas. Es una herramienta de creación y experimentación con IA generativa.',
        biblioteca: 'Sí, incluye plantillas y generación asistida por IA.',
        multiplayer: 'Individual. Las apps creadas se pueden compartir con toda la clase.',
        materias: ['Tecnología', 'Informática'],
        etapas: ['ESO', 'Bachillerato'],
    },
    // Math games
    PAU: {
        descripcion: 'Los exámenes reales de la PAU de Aragón de Matemáticas II y de Matemáticas Aplicadas a las CC. SS. (2025 y 2026, ordinaria y extraordinaria). Cada ejercicio está clasificado por tipo (matrices, sistemas, geometría, límites, derivadas, integrales, probabilidad, normal, programación lineal, inferencia) e indica los conocimientos previos que necesitas y el tiempo que deberías dedicarle en el examen.',
        tipoPreguntas: 'Ejercicios reales con apartados: escribes tus resultados y se comprueban solos (fracciones, decimales, opciones). Pistas paso a paso, solución completa, «cómo se ataca» y autocorrección con los criterios oficiales del tribunal. Simulacro de 90 minutos con elección de opciones, tiempo por pregunta y nota.',
        biblioteca: '68 ejercicios de 10 exámenes (2025, 2026 y modelos orientativos 2027) con criterios de corrección de la Universidad de Zaragoza. Esquema de resolución, conocimientos previos y trampas por cada tipo de ejercicio. PDF de un examen o por tipos, con o sin soluciones (también en el Centro PDF).',
        multiplayer: 'Individual, con envío al profesor. Cada ejercicio se puede compartir con un enlace.',
        materias: ['Matemáticas'],
        etapas: ['Bachillerato'],
    },
    PAU_INGLES: {
        descripcion: 'Los exámenes de la PAU de Aragón de Inglés (Lengua Extranjera II): convocatoria ordinaria de 2026 y modelo orientativo de 2027. Cada ejercicio indica qué tipo es, lo que hay que saber antes y el tiempo que deberías dedicarle; hay simulacro de 90 minutos y PDF. Dentro de Idiomas.',
        tipoPreguntas: 'Verdadero o falso con cita del texto, preguntas para responder con tus palabras, vocabulario del texto, elección múltiple de gramática, transformaciones y redacción de 120-160 palabras. Las respuestas cortas se comprueban solas; las abiertas, con la respuesta modelo y los criterios oficiales.',
        biblioteca: 'Exámenes de la Universidad de Zaragoza con las respuestas oficiales (2026) o de Pikt (modelo), redacciones modelo y criterios de corrección. Los textos de prensa van resumidos, con enlace al examen oficial.',
        multiplayer: 'Individual, con envío al profesor. Cada ejercicio se puede compartir con un enlace.',
        materias: ['Inglés', 'Idiomas'],
        etapas: ['Bachillerato'],
    },
    PAU_FRANCES: {
        descripcion: 'Los exámenes de la PAU de Aragón de Francés (Lengua Extranjera II): convocatoria ordinaria de 2026 y modelo orientativo de 2027, con tipo de ejercicio, conocimientos previos, tiempo, simulacro de 90 minutos y PDF. Dentro de Idiomas.',
        tipoPreguntas: 'Verdadero o falso con cita del texto, preguntas para responder con tus palabras, vocabulario del texto, elección múltiple de gramática, transformaciones y redacción de 120-160 palabras. Las respuestas cortas se comprueban solas; las abiertas, con la respuesta modelo y los criterios oficiales.',
        biblioteca: 'Exámenes de la Universidad de Zaragoza con respuestas y redacciones modelo de Pikt (la universidad solo publica criterios generales) y criterios de corrección oficiales.',
        multiplayer: 'Individual, con envío al profesor. Cada ejercicio se puede compartir con un enlace.',
        materias: ['Francés', 'Idiomas'],
        etapas: ['Bachillerato'],
    },
    DIBUJO_TECNICO: {
        descripcion: 'Tablero de dibujo técnico con instrumentos reales: escuadra, cartabón, regla graduada y compás. Los instrumentos se arrastran, se giran y se apoyan uno en otro para deslizarlos; el compás se pincha, se abre y se gira para trazar arcos. Las rectas no se dibujan solas: se trazan con el lápiz pegado al borde. Incluye la explicación paso a paso de cada construcción con los instrumentos colocados.',
        tipoPreguntas: 'Retos de construcción con figuras nuevas cada vez: paralela y perpendicular por un punto, mediatriz, bisectriz, dividir un segmento en partes iguales (Tales), circuncentro, baricentro, ortocentro e incentro. Se corrigen solos: las rectas deben coincidir y los puntos tienen que salir del cruce de los trazos del alumno.',
        biblioteca: 'No necesita recursos: genera las figuras al azar en tres niveles. Pistas paso a paso.',
        multiplayer: 'Individual, con envío al profesor.',
        materias: ['Matemáticas', 'Plástica', 'Tecnología'],
        etapas: ['ESO', 'Bachillerato'],
    },
    DERIVADAS: {
        descripcion: 'Todo sobre derivadas de Bachillerato: teoría interactiva (de la tasa de variación media a la optimización), calculadora que deriva cualquier función paso a paso diciendo la regla de cada paso, explorador de la recta tangente con la gráfica de f′ y tabla de derivadas.',
        tipoPreguntas: 'Ejercicios generados al azar en tres niveles: inmediatas, producto, cociente, regla de la cadena, derivación logarítmica y problemas con gráficas (leer la pendiente de una tangente, signo de f′, elegir la gráfica de f′, tasa de variación media, recta tangente, máximos y mínimos, velocidad y aceleración, optimización). Se responde escribiendo la derivada: se acepta cualquier forma equivalente.',
        biblioteca: 'Motor propio de derivación simbólica: ejercicios nuevos cada vez, con pistas y solución paso a paso. No necesita recurso del profesor.',
        multiplayer: 'Individual, con envío al profesor.',
        materias: ['Matemáticas'],
        etapas: ['Bachillerato'],
    },
    TRIGONOMETRIA: {
        descripcion: 'Todos los contenidos de trigonometría de ESO y Bachillerato: el esquema para resolver triángulos paso a paso (razones, Pitágoras, altura, seno y coseno), teoría con ejemplos que cambian, resúmenes de fórmulas en PDF, resolutor de triángulos, circunferencia goniométrica interactiva y problemas reales con su dibujo.',
        tipoPreguntas: 'Ejercicios generados al azar en tres niveles: triángulos rectángulos y no rectángulos, áreas, radianes, cuadrantes, valores exactos, razones con las identidades, simplificar, demostrar, suma, doble y mitad, ecuaciones y funciones. Con pistas, solución paso a paso y guía opcional con el esquema.',
        biblioteca: 'Más de 60 modelos de problema (alturas, doble medida, pendientes, construcciones, polígonos, navegación, topografía y física), con números nuevos cada vez, y fichas PDF listas. No necesita recurso del profesor.',
        multiplayer: 'Individual, con envío al profesor. También con mandos micro:bit y en Invasión Pi.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    GEOMETRIX: {
        descripcion: 'Calculadora interactiva de geometría: áreas, perímetros de figuras planas, volúmenes de sólidos 3D y regla virtual con animaciones y fórmulas visualizadas.',
        tipoPreguntas: 'No hay preguntas. Es una herramienta de cálculo y visualización geométrica.',
        biblioteca: 'Sí, incluye todas las figuras geométricas planas y sólidos con sus fórmulas.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    CALCULO: {
        descripcion: 'Ejercicios de cálculo mental con tiempo. Configura el tipo de operaciones (suma, resta, multiplicación, división), rango de números y tiempo límite. Ideal para agilidad aritmética.',
        tipoPreguntas: 'Operaciones aritméticas generadas automáticamente según la configuración elegida.',
        biblioteca: 'Sí, genera ejercicios automáticamente. Sin necesidad de recurso del profesor.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    DINERO: {
        descripcion: 'Herramienta de cálculo con dinero: paga la cantidad exacta eligiendo billetes y monedas, calcula la vuelta, el precio total por unidades (proporcionalidad), el IVA (4% / 10% / 21% según el producto) y las rebajas. Genera los ejercicios automáticamente.',
        tipoPreguntas: 'Situaciones de compra generadas automáticamente: pagar exacto, vuelta, precio total/por unidad, IVA y descuentos.',
        biblioteca: 'Sí, genera ejercicios automáticamente. Sin necesidad de recurso del profesor.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    FICHAS_MW: {
        descripcion: 'Centro de fichas imprimibles de Math World. El profesor elige una colección lista (por etapa, curso y tema) o crea la suya mezclando ejercicios de todas las herramientas: cálculo, números, fracciones, dinero y porcentajes, divisibilidad, potencias, medidas, geometría, estadística, probabilidad, ecuaciones, sistemas, polinomios, funciones y geometría analítica. Descarga el PDF para repartir en papel y corrige en clase con el modo pizarra, paso a paso.',
        tipoPreguntas: 'Ejercicios generados automáticamente con solución y pasos: operaciones, problemas, ecuaciones, áreas, probabilidad… Cada ejercicio tiene los apartados que quiera el profesor.',
        biblioteca: 'Sí: más de 30 colecciones listas para usar y una galería con las fichas que comparten otros profesores. Se guardan con la cuenta de Google y se comparten con un enlace.',
        multiplayer: 'Para dirigir la clase: ficha en papel + corrección interactiva en el monitor (revelar pasos y comprobar respuestas).',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO', 'Bachillerato'],
    },
    FRACCIONES: {
        descripcion: 'Fracciones de forma visual con rectángulos divididos. Laboratorio para manipular numerador y denominador en tiempo real (equivalencia, suma, resta, multiplicación, división, potencia y raíz cuadrada), base de ejercicios generados automáticamente y modo «tirón de cuerda» por equipos.',
        tipoPreguntas: 'Identificar la fracción pintada, fracciones equivalentes, simplificar y operaciones (suma, resta, multiplicación, división, potencia y raíz). Se generan automáticamente por niveles.',
        biblioteca: 'Sí, genera los ejercicios automáticamente. Sin necesidad de recurso del profesor.',
        multiplayer: 'Individual y por equipos (tirón de cuerda a 2 bandas en la misma pantalla).',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    ECUACIONES: {
        descripcion: 'Herramienta para resolver ecuaciones de primer y segundo grado paso a paso. Muestra el proceso completo de despeje con visualización de cada operación.',
        tipoPreguntas: 'Ecuaciones de primer y segundo grado. Genera ejemplos automáticamente.',
        biblioteca: 'Sí, genera ecuaciones automáticamente con distintos niveles de dificultad.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    ECUACION_SISTEMAS: {
        descripcion: 'Herramienta completa de sistemas de ecuaciones, de 2.º de ESO a 2.º de Bachillerato: teoría con ejemplos que se generan al momento (reducción, sustitución, igualación, gráfico, Gauss, Cramer, Rouché-Frobenius y no lineales), ejercicios con números nuevos cada vez y resolución paso a paso por el método que se elija, solución gráfica, partida por curso (contrarreloj o sin tiempo, de 1 a 4 pantallas), lienzo de operaciones y fichas PDF con soluciones.',
        tipoPreguntas: 'Retos con dibujos (2 a 5 objetos, hasta 5 líneas o en cuadrícula), 2×2 con paréntesis y denominadores, método gráfico, clasificar, 3×3, parámetros, no lineales (potencias, raíces, x en el denominador, exponenciales y logarítmicos) y problemas de números y cifras que se invierten, edades, compras, mezclas, móviles, proporcionalidad inversa, áreas, volúmenes, física, química y economía.',
        biblioteca: 'Sí: genera los ejercicios y unos 80 modelos de problema, más una colección clásica de 15 problemas.',
        multiplayer: 'Individual, modo dual (2 jugadores), pantalla dual táctil, de 1 a 4 pantallas en la partida y tirón de cuerda por equipos (también con mandos micro:bit). Retos por enlace y envío de informe al profesor con el código docente.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    POTENCIAS_RAICES: {
        descripcion: 'Práctica de potencias y raíces con ejercicios generados aleatoriamente (basados en la relación de 4º ESO): calcular potencias (base negativa, exponente 0 y negativos), base fraccionaria, pasar a potencia de base entera, todas las propiedades (producto/cociente de igual base, potencia de potencia, mismo exponente, base racional), sacar factor común (c·bⁿ), notación científica, y raíces (extraer factor y sumar/restar raíces equivalentes). Incluye teoría y autocorrección con sonido.',
        tipoPreguntas: 'Potencias y propiedades, base fraccionaria/entera, factor común, notación científica y raíces. Ejercicios aleatorios ilimitados con «Generar nuevos». Teoría con explicaciones visuales animadas (mini-vídeo) de por qué se cumple cada propiedad.',
        biblioteca: 'Sí, genera ejercicios automáticamente por tipo.',
        multiplayer: 'Individual, modo dual (2 tableros independientes, cada uno elige su tipo) y modo competición «tirón de cuerda» (mismo tipo, ejercicios distintos, meta configurable). Puntuación en % al corregir y envío de informe al profesor con el código docente.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    CALCULADORA: {
        descripcion: 'Uso didáctico de la calculadora científica Casio fx-82MS: no solo calcular, sino descubrir regularidades. 10 bloques: operaciones combinadas y paréntesis, potencias y raíces, fracciones (a b/c, d/c), sistema sexagesimal (° ′ ″), notación científica (EXP), constantes π y e, trigonometría, logaritmos, valor numérico de un polinomio y memoria (M+, M−, RCL, Ans). Cada reto muestra la secuencia exacta de teclas animada sobre una fx-82MS virtual. También se abre con el botón 🧮 desde las demás apps de Math World con los bloques de cada tema.',
        tipoPreguntas: 'Retos contextualizados con respuesta numérica (decimal, fracción, notación científica o grados-minutos-segundos), con explicación y error típico, y series de cálculos encadenados con una pregunta para deducir el patrón.',
        biblioteca: 'Sí, 36 retos y 21 series de regularidades.',
        multiplayer: 'Individual. El progreso se guarda en el dispositivo y cada bloque completado queda en «Mis registros».',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    PIZARRAS_VERTICALES: {
        descripcion: 'Banco de problemas de ingenio para trabajar en pizarras verticales (aulas de pensamiento): grupos aleatorios de 3, de pie, con un solo rotulador. Organizado por los sentidos matemáticos (numérico, medida, espacial, algebraico, estocástico) y un bloque de lógica e ingenio, en la línea del programa ARCOMAT de Aragón para 1º y 2º ESO. Cada problema trae instrucciones para el profesor: cómo lanzarlo, pistas graduadas, extensiones, errores frecuentes, consolidación y solución.',
        tipoPreguntas: 'Problemas abiertos de suelo bajo y techo alto (estimación de Fermi, patrones, recuento, estrategias de juego, lógica). Problemas «de arranque» no curriculares para crear la cultura de pensar en grupo.',
        biblioteca: 'Sí, 33 problemas propios y 6 juegos de magia matemática para proyectar (cartas mágicas en binario, adivino en 7 preguntas, truco del 1089, adivino de cumpleaños, la cifra borrada y el 21 contra la máquina), cada uno con su explicación y retos para las pizarras. El profesor puede añadir los suyos (con la fuente), exportarlos e importarlos.',
        multiplayer: 'En grupo, en el aula: modo proyector con cronómetro y pistas, sorteo de grupos visible, impresión del enunciado o de la ficha del profesor y registro de cada sesión en «Mis registros».',
        materias: ['Matemáticas'],
        etapas: ['Primaria', 'ESO'],
    },
    FUNCIONES: {
        descripcion: 'Explorador interactivo de funciones matemáticas: representación gráfica en el plano cartesiano, análisis de dominio, recorrido, crecimiento, extremos y simetrías.',
        tipoPreguntas: 'Análisis y representación de funciones. La herramienta genera ejemplos automáticamente.',
        biblioteca: 'Sí, incluye tipos de funciones con ejemplos y ejercicios de análisis.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    'GEOMETRÍA_ANALÍTICA': {
        descripcion: 'Herramienta de geometría analítica: ecuaciones de rectas, parábolas, hipérbolas y elipses en el plano cartesiano. Representación gráfica interactiva.',
        tipoPreguntas: 'Ecuaciones de rectas y cónicas, análisis gráfico de figuras en el plano.',
        biblioteca: 'Sí, genera ejemplos automáticamente de rectas y cónicas.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    POLINOMIOS: {
        descripcion: 'Herramienta de álgebra para trabajar con polinomios: suma, resta, multiplicación, división polinómica, factorización y regla de Ruffini con pasos detallados.',
        tipoPreguntas: 'Operaciones con polinomios generadas automáticamente.',
        biblioteca: 'Sí, genera ejercicios de cada tipo de operación automáticamente.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    ESTADISTICA: {
        descripcion: 'Herramienta de estadística descriptiva: tablas de frecuencias absolutas y relativas, media, mediana, moda, varianza, desviación típica y representaciones gráficas.',
        tipoPreguntas: 'Análisis estadístico de conjuntos de datos. El alumno introduce datos o usa los ejemplos.',
        biblioteca: 'Sí, incluye conjuntos de datos de ejemplo y genera automáticamente.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
    PROBABILIDAD: {
        descripcion: 'Simulador de dados interactivo para el estudio de la probabilidad. Permite elegir tipo de dado, número de dados, realizar experimentos y analizar frecuencias relativas.',
        tipoPreguntas: 'Experimentos aleatorios con dados. No son preguntas sino simulaciones probabilísticas.',
        biblioteca: 'Sí, simulador propio con dados estándar y personalizados.',
        multiplayer: 'Individual.',
        materias: ['Matemáticas'],
        etapas: ['ESO', 'Bachillerato'],
    },
};

const MATERIA_COLORS = {
    'Universal': '#78909C',
    'Matemáticas': '#009688',
    'Lengua y Literatura': '#7B1FA2',
    'Inglés': '#0288D1',
    'Ciencias Naturales': '#388E3C',
    'Ciencias Sociales': '#F57C00',
    'Física': '#C62828',
    'Geografía': '#00796B',
    'Historia': '#6D4C41',
    'Arte': '#AD1457',
    'Música': '#5E35B1',
    'Tecnología': '#546E7A',
    'Biología': '#2E7D32',
    'Química': '#E65100',
    'Orientación': '#00838F',
    'Atención a la Diversidad': '#00838F',
    'Dibujo Técnico': '#546E7A',
    'Lengua Extranjera': '#1565C0',
    'FP': '#4E342E',
};

const ETAPA_COLORS = {
    'Infantil': '#F06292',
    'Primaria': '#66BB6A',
    'ESO': '#42A5F5',
    'Bachillerato': '#EF5350',
    'FP': '#FFA726',
    'Formación Continua': '#8D6E63',
};

// --- CONFIGURACIÓN POR MATERIA ---
export const MATERIAS_CONFIG = [
    {
        id: 'MATEMATICAS', label: 'Matemáticas', emoji: '🔢', color: '#009688',
        keywords: ['matemáticas', 'mates', 'math', 'calculo', 'algebra', 'geometria', 'estadistica', 'probabilidad', 'fraccion', 'ecuacion', 'funcion', 'numero', 'operacion'],
        specificIds: ['MATH_WORLD_PORTAL', 'GEOMETRIX', 'TRIGONOMETRIA', 'DERIVADAS', 'PAU', 'CALCULO', 'BINGO', 'DINERO', 'FRACCIONES', 'ECUACIONES', 'ECUACION_SISTEMAS', 'FUNCIONES', 'GEOMETRÍA_ANALÍTICA', 'POLINOMIOS', 'POTENCIAS_RAICES', 'CALCULADORA', 'PIZARRAS_VERTICALES', 'MATES_MANDOS', 'LAB_MICROBIT', 'ESTADISTICA', 'PROBABILIDAD', 'MATHLE', 'OLYMPICLIVE', 'SOLAR_SYSTEM', 'OVNI', 'INVASORES', 'PATIO_JUEGOS'],
    },
    {
        id: 'LENGUA', label: 'Lengua', emoji: '📖', color: '#7B1FA2',
        keywords: ['lengua', 'castellano', 'español', 'literatura', 'gramatica', 'sintaxis', 'vocabulario', 'comprension', 'escritura', 'lectura', 'texto', 'ortografia'],
        specificIds: ['SINTAXIS', 'PATIO_JUEGOS', 'STORYCUBES', 'LENGUA_SIGNOS', 'LINEA_TIEMPO', 'VANILA', 'OVNI', 'ARCO'],
    },
    {
        id: 'GEO_HISTORIA', label: 'Geo e Historia', emoji: '🌍', color: '#F57C00',
        keywords: ['geografia', 'historia', 'sociales', 'ciencias sociales', 'mapa', 'comunidades', 'europa', 'mundo', 'continente', 'pais', 'capital', 'civilizacion', 'cultura', 'prehistoria', 'imperio', 'imperios', 'edad antigua', 'edad media'],
        specificIds: ['GEOGRAFIA', 'PATIO_JUEGOS', 'IMPERIOS', 'ORIENTACION', 'LINEA_TIEMPO', 'SOLAR_SYSTEM', 'ETIQUETAS', 'OVNI', 'INVASORES'],
    },
    {
        id: 'FISICA_QUIMICA', label: 'Física y Química', emoji: '⚗️', color: '#C62828',
        keywords: ['fisica', 'quimica', 'ciencias', 'energia', 'fuerza', 'reaccion', 'elemento', 'atomo', 'molecula', 'electricidad', 'movimiento', 'calor', 'luz', 'ondas'],
        specificIds: ['SIMULADORES_FISICA', 'SOLAR_SYSTEM', 'ETIQUETAS', 'OVNI', 'INVASORES'],
    },
    {
        id: 'BIOLOGIA', label: 'Biología', emoji: '🔬', color: '#2E7D32',
        keywords: ['biologia', 'ciencias naturales', 'naturaleza', 'animal', 'planta', 'celula', 'ecosistema', 'anatomia', 'cuerpo', 'organismo', 'evolucion', 'genetica'],
        specificIds: ['BIOLOGIA', 'PATIO_JUEGOS', 'SOLAR_SYSTEM', 'ETIQUETAS', 'OVNI', 'INVASORES'],
    },
    {
        id: 'MUSICA', label: 'Música', emoji: '🎵', color: '#5E35B1',
        keywords: ['musica', 'music', 'notas', 'instrumento', 'ritmo', 'melodia', 'armonia', 'partitura', 'solfeo', 'cancion'],
        specificIds: ['MUSICA', 'OVNI'],
    },
    {
        id: 'TECNOLOGIA', label: 'Tecnología', emoji: '⚙️', color: '#546E7A',
        keywords: ['tecnologia', 'tecno', 'informatica', 'robotica', 'circuito', 'maquina', 'programacion', 'dibujo tecnico', 'diseño', 'vistas', 'mecanismo'],
        specificIds: ['VISTAS_DIDRICAS', 'DIBUJO_TECNICO', 'ROBOTICA_BLOQUES', 'CONDUCCION', 'PHISHING', 'OVNI'],
    },
    {
        id: 'PLASTICA', label: 'Plástica', emoji: '🎨', color: '#AD1457',
        keywords: ['plastica', 'arte', 'dibujo', 'visual', 'pintura', 'artistica', 'escultura', 'color', 'forma', 'volumen', 'perspectiva'],
        specificIds: ['DIBUJO_TECNICO', 'STORYCUBES', 'EAE', 'PUZZLE_IMAGENES', 'VISTAS_DIDRICAS', 'OVNI'],
    },
    {
        id: 'IDIOMAS', label: 'Idiomas', emoji: '🌐', color: '#1565C0',
        keywords: ['ingles', 'english', 'frances', 'french', 'aleman', 'german', 'idioma', 'lengua extranjera', 'irregular', 'verbo', 'listening', 'speaking', 'grammar'],
        specificIds: ['PAU_INGLES', 'PAU_FRANCES', 'IRREGULAR_VERBS', 'LISTENING', 'BINGO', 'DINAMICAS_AULA', 'QUIEN_HISTORICO', 'ENIGMIC', 'VANILA', 'OVNI', 'INVASORES'],
    },
    {
        id: 'ED_FISICA', label: 'Educación Física', emoji: '🏃', color: '#15803d',
        keywords: ['educacion fisica', 'deporte', 'deportes', 'futbol', 'baloncesto', 'atletismo', 'escalada', 'climbing', 'juegos motores', 'olimpiadas'],
        specificIds: ['FUTBOLQUIZZ', 'CLIMBING', 'ORIENTACION', 'OVNI'],
    },
    {
        id: 'TUTORIA', label: 'Tutoría y aula', emoji: '🍎', color: '#c2410c',
        keywords: ['tutoria', 'convivencia', 'emociones', 'valores', 'orientacion', 'cohesion de grupo', 'funciones ejecutivas', 'quien es quien'],
        specificIds: ['FUNCIONES_EJECUTIVAS', 'QUIEN_ES_QUIEN', 'DINAMICAS_AULA', 'CONDUCCION', 'PHISHING', 'OVNI'],
    },
];

// Slug "bonito" por materia para el enlace directo (pikt.es/<slug>) y para reflejarlo en la URL
const MATERIA_ROUTE = {
    MATEMATICAS: 'mates',
    LENGUA: 'lengua',
    GEO_HISTORIA: 'gyh',
    FISICA_QUIMICA: 'fyq',
    BIOLOGIA: 'bio',
    MUSICA: 'music',
    TECNOLOGIA: 'tecno',
    PLASTICA: 'plastica',
    IDIOMAS: 'idiomas',
    ED_FISICA: 'edfisica',
    TUTORIA: 'tutoria',
};
// Mapa inverso (con alias) para reconocer la ruta entrante → id de materia
const MATERIA_SLUGS = {
    mates: 'MATEMATICAS', matematicas: 'MATEMATICAS', matecas: 'MATEMATICAS',
    lengua: 'LENGUA', lenguaje: 'LENGUA',
    gyh: 'GEO_HISTORIA', geohistoria: 'GEO_HISTORIA', 'geo-historia': 'GEO_HISTORIA', sociales: 'GEO_HISTORIA',
    fyq: 'FISICA_QUIMICA', fisic: 'FISICA_QUIMICA', 'fisica-quimica': 'FISICA_QUIMICA', fisicaquimica: 'FISICA_QUIMICA',
    bio: 'BIOLOGIA', biologia: 'BIOLOGIA',
    music: 'MUSICA', musica: 'MUSICA',
    tecno: 'TECNOLOGIA', tecnologia: 'TECNOLOGIA',
    plastica: 'PLASTICA', plastik: 'PLASTICA',
    idiomas: 'IDIOMAS', ingles: 'IDIOMAS',
    edfisica: 'ED_FISICA', 'educacion-fisica': 'ED_FISICA',
    tutoria: 'TUTORIA',
};

// PAU por materias: ruta → herramienta (grupo de src/pau/categorias.js), asignatura y adónde vuelve
const PAU_RUTAS = {
    ingles: { grupo: 'idiomas', asig: 'ing', desde: '/idiomas' },
    frances: { grupo: 'idiomas', asig: 'fra', desde: '/idiomas' },
    lengua: { grupo: 'lengua', asig: 'len', desde: '/lenguacastellana' },
    biologia: { grupo: 'bio', asig: 'bio', desde: '/?juego=biologia' },
    todas: { grupo: 'todas', asig: null, desde: '/?gestion=menu' },
};

const MATH_ONLY_IDS = new Set(['SIXSEVEN']);
const GESTION_IDS = ['GESTION_AULA', 'QUESTION_SENDER', 'OMNINTERACTIVE', 'VIDEOQUIZZ', 'FUNCIONES_EJECUTIVAS', 'CORRECTOR'];
// Herramientas con IA, siempre disponibles en todas las materias (separadas de la gestión de aula)
const IA_IDS = ['MINIAPP_CREATOR'];

const EXTRA_TOOLS = {
    OMNINTERACTIVE:     { id: 'OMNINTERACTIVE',     name: 'Omninteractive',   emoji: '📚', color: '#6D28D9' },
    VIDEOQUIZZ:         { id: 'VIDEOQUIZZ',         name: 'VideoQuizz',       emoji: '🎬', color: '#DC2626' },
    FUNCIONES_EJECUTIVAS:{ id: 'FUNCIONES_EJECUTIVAS',name: 'Func. Ejecutivas',emoji: '🧠', color: '#FF5722' },
    CORRECTOR:          { id: 'CORRECTOR',          name: 'Corrector de exámenes', emoji: '📝', color: '#0f766e', shareable: true },
    SOLAR_SYSTEM:       { id: 'SOLAR_SYSTEM',       name: 'Sistema Solar',    emoji: '🪐', color: '#3B82F6' },
    MUSICA:             { id: 'MUSICA',             name: 'Música',           emoji: '🎵', color: '#8b5cf6' },
    GEOGRAFIA:          { id: 'GEOGRAFIA',          name: 'Geografía',        emoji: '🌍', color: '#0d9488' },
    IMPERIOS:           { id: 'IMPERIOS',           name: 'Imperios',         emoji: '🏛️', color: '#b45309' },
    ORIENTACION:        { id: 'ORIENTACION',        name: 'Orientación',      emoji: '🚩', color: '#c026d3' },
    PHISHING:           { id: 'PHISHING',           name: '¿Phishing o legítimo?', emoji: '🎣', color: '#5b5bd6' },
    DINAMICAS_AULA:     { id: 'DINAMICAS_AULA',     name: 'Dinámicas de aula', emoji: '🎉', color: '#ec4899' },
    BIOLOGIA:           { id: 'BIOLOGIA',           name: 'Biología',         emoji: '🔬', color: '#16a34a' },
    GESTION_AULA:       { id: 'GESTION_AULA',       name: 'Gestión Aula',     emoji: '🏫', color: '#e67e22' },
    VISTAS_DIDRICAS:    { id: 'VISTAS_DIDRICAS',    name: 'Vistas Diédricas', emoji: '📐', color: '#7c3aed' },
    DIBUJO_TECNICO:     { id: 'DIBUJO_TECNICO',     name: 'Dibujo técnico',   emoji: '📐', color: '#1e40af', shareable: true, shareUrl: `${typeof window !== 'undefined' ? window.location.origin : ''}/dibujotecnico` },
    SIMULADORES_FISICA: { id: 'SIMULADORES_FISICA', name: 'Física',           emoji: '🔭', color: '#e74c3c' },
    MINIAPP_CREATOR:    { id: 'MINIAPP_CREATOR',    name: 'Creación App con IA', emoji: '🤖', color: '#0ea5e9' },
    LINEA_TIEMPO:       { id: 'LINEA_TIEMPO',       name: 'Línea del Tiempo', emoji: '🕰️', color: '#2980b9' },
    ROBOTICA_BLOQUES:   { id: 'ROBOTICA_BLOQUES',   name: 'Programación y Robótica', emoji: '🤖', color: '#0EA5E9' },
    QUIEN_ES_QUIEN:     { id: 'QUIEN_ES_QUIEN',     name: '¿Quién es quién?', emoji: '🕵️', color: '#7c3aed' },
    QUIEN_HISTORICO:    { id: 'QUIEN_HISTORICO',    name: '¿Quién es quién? histórico', emoji: '🧐', color: '#8e44ad' },
};

// --- FUNCIONES DE AYUDA PARA BÚSQUEDA INTELIGENTE ---

// Calcula la distancia de edición (cuántos cambios faltan para que sean iguales)
const levenshteinDistance = (s, t) => {
    if (!s.length) return t.length;
    if (!t.length) return s.length;
    const arr = [];
    for (let i = 0; i <= t.length; i++) {
        arr[i] = [i];
        for (let j = 1; j <= s.length; j++) {
            arr[i][j] =
                i === 0
                    ? j
                    : Math.min(
                        arr[i - 1][j] + 1,
                        arr[i][j - 1] + 1,
                        arr[i - 1][j - 1] + (s[j - 1] === t[i - 1] ? 0 : 1)
                    );
        }
    }
    return arr[t.length][s.length];
};

// Comprueba si hay coincidencia (Incluye: contiene, contenido en, o similitud > 80%)
const checkFuzzyMatch = (text, search) => {
    const t = cleanText(text);
    const s = cleanText(search);

    if (!t || !s) return false;

    // 1. Coincidencia exacta o contención (rápida)
    if (t.includes(s) || s.includes(t)) return true;

    // 2. Coincidencia difusa (80% de similitud)
    const distance = levenshteinDistance(t, s);
    const maxLength = Math.max(t.length, s.length);
    const similarity = 1 - distance / maxLength;

    return similarity >= 0.8; // Umbral del 80%
};



const FAKE_MATHLE = {
    id: 'fake-mathle',
    titulo: 'Desafío MathLe',
    tipoJuego: 'MATHLE',
    temas: 'Matemáticas',
    ciclo: 'Primaria, Secundaria, Bachillerato, Otros',
    profesorNombre: 'PiKT',
    poblacion: 'Global',
    pais: 'Global',
    accessCode: 'MATH',
    playCount: '+1000'
};
// Función Helper para detectar juegos en vivo y separar PiLive de Wordle
const esJuegoEnVivo = (r) => {
    if (r.tipoJuego === 'MATHLIVE' || r.tipoJuego === 'THINKHOOT' || r.tipoJuego === 'OLYMPICLIVE') return true;
    // Si es un PiLive antiguo (se guardaban como PRO pero NO son Wordle)
    if (r.tipo === 'PRO' && r.tipoJuego !== 'WORDLE' && r.tipoJuego !== 'MATHLIVE') return true;
    return false;
};
// Recursos de OTROS juegos cuyas preguntas son de 4 respuestas (1 correcta + 3 incorrectas): también se
// juegan en PiLive (en vivo, yo solo, tarjetas, mandos). Se cuentan los mismos campos que convierte
// lanzarComoGestor (pregunta, correcta/respuesta, incorrectas). Al menos 3 preguntas y la mitad del recurso.
const TIPOS_NO_PILIVE = new Set(['QUESTION_SENDER', 'EAE', 'LISTENING', 'LISTENING_RECURSO', 'DINAMICA_SEMAFORO', 'CALAMAR', 'OLYMPIC']);
const tieneCuatroRespuestas = (r) => {
    if (!r || esJuegoEnVivo(r) || TIPOS_NO_PILIVE.has(r.tipoJuego) || r.tipo === 'OLYMPIC') return false;
    const ps = Array.isArray(r.hojas) && r.hojas.length ? r.hojas.flatMap(h => h.preguntas || []) : (r.preguntas || []);
    if (!ps.length) return false;
    const cuatro = ps.filter(p => p && String(p.pregunta || '').trim() && String(p.correcta || p.respuesta || '').trim()
        && Array.isArray(p.incorrectas) && p.incorrectas.filter(x => String(x ?? '').trim()).length >= 3).length;
    return cuatro >= 3 && cuatro >= ps.length * 0.5;
};
// Copia del recurso para usarlo como PiLive (el original no se toca)
const comoPiLive = (r) => ({ ...r, tipoJuego: 'THINKHOOT', tipoJuegoOriginal: r.tipoJuego });

const getAppInfo = (tipoJuego) => {
    if (!tipoJuego) return { name: 'Recurso', color: '#999' };

    if (tipoJuego === 'CAZABURBUJAS' || tipoJuego === 'PIKATRON') {
        return { name: 'Burbujas/Pikatron', color: '#de896e' };
    }
    if (tipoJuego === 'WORDLE' || tipoJuego === 'SOPA') {
        return { name: 'Wordle / Sopa', color: '#4CAF50' };
    }


    const app = APPS.find(a => a.id === tipoJuego);
    if (app) return app;
    if (tipoJuego === 'PRO') return { name: 'PiLive', color: '#9C27B0' };
    if (tipoJuego === 'QUESTION_SENDER') return { name: 'Q-Sender', color: '#2c3e50' };
    if (tipoJuego === 'KARTINGED') return { name: 'Karting', color: '#FF6B00' };
    return { name: tipoJuego, color: '#999' };
};

// Función para limpiar textos (quitar tildes, mayúsculas y espacios extra)
const cleanText = (str) => {
    if (!str) return "";
    return String(str)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Quitar tildes
        .toLowerCase()
        .trim();
};

// ─── Modal de opciones para compartir ────────────────────────────────────────
// Compartir una tarjeta. Dos opciones:
//  · Enlace normal: abre el juego y cada uno lo configura.
//  · Con configuración: el profe fija los ajustes y el enlace (?reto=…) abre el
//    juego listo para jugar y enviar el resultado (juegos de HERRAMIENTAS_RETO).
// Apps que se pueden compartir desde la tarjeta Math World (sin entrar en ella)
const appsMathWorldCompartir = () => {
    const o = typeof window !== 'undefined' ? window.location.origin : '';
    const ruta = (a) => herramientaPorId(a.id)?.ruta || (a.shareUrl ? a.shareUrl.replace(o, '') : `/?juego=${a.id.toLowerCase()}`);
    const mates = APPS.filter(a => (a.isMath || a.alsoMath) && !a.comingSoon)
        .map(a => ({ id: a.id, label: a.name.replace(/_/g, ' '), emoji: a.emoji || '🧮', ruta: ruta(a) }));
    const primaria = [
        { id: 'PATIO_JUEGOS', label: 'Patio de Juegos', emoji: '🛝', ruta: '/primaria/patio' },
        { id: 'MATES_OAOA', label: 'Método OAOA', emoji: '🧮', ruta: '/primaria/oaoa' },
        { id: 'FERIA_MATES', label: 'Feria del Cálculo', emoji: '🎡', ruta: '/primaria/feria' },
        { id: 'DIVISIBILIDAD', label: 'Divisibilidad', emoji: '🔢', ruta: '/primaria/divisibilidad' },
        { id: 'MENSEKI', label: 'Menseki (áreas)', emoji: '📐', ruta: '/primaria/menseki' },
        { id: 'BINGO', label: 'Bingo', emoji: '🎱', ruta: '/primaria/bingo' },
        { id: 'GEO_PERIMETRO_AREA', label: 'Perímetros y Áreas', emoji: '🟩', ruta: '/primaria/geometria/perimetro-area' },
        { id: 'GEO_VISOR_POLIEDROS', label: 'Poliedros 3D', emoji: '🔷', ruta: '/primaria/geometria/poliedros' },
        { id: 'GEO_UNIDADES', label: 'Cambio de unidades', emoji: '🔁', ruta: '/primaria/geometria/unidades' },
        { id: 'DUELO_PIRATAS', label: 'Duelo de Piratas', emoji: '🏴‍☠️', ruta: '/duelo-piratas' },
    ];
    return { mates, primaria };
};
const esConfigurable = (id) => !!(herramientaPorId(id) || JUEGOS_RECURSO[id]);

function SelectorAppMates({ onElegir, onPortal, onClose }) {
    const { mates, primaria } = appsMathWorldCompartir();
    const Boton = ({ a }) => (
        <button onClick={() => onElegir({ id: a.id, url: `${window.location.origin}${a.ruta}`, titulo: a.label })}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 10px', borderRadius:12, border:'1.5px solid #e2e8f0', background:'white', cursor:'pointer', textAlign:'left', fontFamily:'inherit' }}>
            <span style={{ fontSize:'1.3rem' }}>{a.emoji}</span>
            <span style={{ flex:1, fontWeight:700, fontSize:'0.84rem', color:'#2c3e50' }}>{a.label}</span>
            {esConfigurable(a.id) && <span title="Se puede compartir con configuración" style={{ fontSize:'0.72rem', background:'#e3f2fd', color:'#1565C0', borderRadius:10, padding:'1px 6px', fontWeight:800 }}>⚙️</span>}
        </button>
    );
    const titulo = (t) => <div style={{ fontSize:'0.74rem', fontWeight:800, color:'#64748b', textTransform:'uppercase', letterSpacing:.5, margin:'14px 0 8px' }}>{t}</div>;
    return (
        <div style={{ position:'fixed', inset:0, zIndex:9000, background:'rgba(0,0,0,0.55)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 }} onClick={onClose}>
            <div style={{ background:'white', borderRadius:20, width:'100%', maxWidth:520, padding:22, boxShadow:'0 20px 50px rgba(0,0,0,0.3)', maxHeight:'90vh', overflowY:'auto', fontFamily:"'Segoe UI', sans-serif" }} onClick={e => e.stopPropagation()}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <h3 style={{ margin:0, color:'#2c3e50', fontSize:'1.05rem' }}>🌍 Compartir de Math World</h3>
                    <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#95a5a6', fontSize:'1.2rem', padding:4 }}>✕</button>
                </div>
                <p style={{ color:'#7f8c8d', fontSize:'0.84rem', margin:'6px 0 0', lineHeight:1.5 }}>Elige la app que quieres enlazar. Las marcadas con ⚙️ se pueden compartir con una configuración fija.</p>
                <button onClick={onPortal} style={{ width:'100%', marginTop:12, padding:'10px 12px', borderRadius:12, border:'2px solid #009688', background:'#E0F2F1', color:'#00695c', fontWeight:800, cursor:'pointer', fontFamily:'inherit' }}>🌍 Toda la zona Math World</button>
                {titulo('Math World')}
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(150px, 1fr))', gap:8 }}>{mates.map(a => <Boton key={a.id} a={a} />)}</div>
                {titulo('Primaria')}
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(150px, 1fr))', gap:8 }}>{primaria.map(a => <Boton key={a.id} a={a} />)}</div>
            </div>
        </div>
    );
}

// La tarjeta Math World abre primero el selector de apps; el resto, el modal directo.
function ShareModal(props) {
    const [sel, setSel] = React.useState(null); // { id, url, titulo }
    if (props.juegoId === 'MATH_WORLD_PORTAL' && !sel) return (
        <SelectorAppMates onElegir={setSel} onClose={props.onClose}
            onPortal={() => setSel({ id: null, url: props.url, titulo: props.titulo })} />
    );
    if (sel) return <ShareModalJuego key={sel.id || 'portal'} url={sel.url} titulo={sel.titulo} juegoId={sel.id} onClose={props.onClose} onVolver={() => setSel(null)} />;
    return <ShareModalJuego {...props} />;
}

function ShareModalJuego({ url, titulo, juegoId, onClose, onVolver = null }) {
    const [copiado, setCopiado] = React.useState(false);
    const [modo, setModo] = React.useState('normal'); // 'normal' | 'editor' | 'reto'
    const [reto, setReto] = React.useState(null);     // { config, resumen }
    const herramienta = juegoId ? herramientaPorId(juegoId) : null;
    const conRecurso = !herramienta && !!(juegoId && JUEGOS_RECURSO[juegoId]);
    const configurable = !!herramienta || conRecurso;

    if (modo === 'editor' && conRecurso) return (
        <ModalRetoRecurso juegoId={juegoId} onVolver={() => setModo('normal')} onClose={onClose} />
    );

    if (modo === 'editor' && herramienta) return (
        <ModalElegirHerramienta
            herramientaInicial={herramienta.id}
            configInicial={reto?.config || null}
            onElegir={(r) => { setReto({ config: r.herramientaConfig, resumen: r.herramientaResumen }); setModo('reto'); }}
            onClose={() => setModo(reto ? 'reto' : 'normal')}
        />
    );
    if (modo === 'reto' && herramienta && reto) return (
        <ModalCompartirReto ruta={herramienta.ruta} config={reto.config} resumen={reto.resumen}
            nombreJuego={herramienta.label} onEditar={() => setModo('editor')} onClose={onClose} />
    );

    const copiar = () => {
        navigator.clipboard.writeText(url).catch(() => {});
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
    };

    const texto = encodeURIComponent(`🔤 ${titulo}\n${url}`);

    const opciones = [
        { label: 'Copiar enlace',     icon: copiado ? '✅' : '🔗', color: '#2c3e50', bg: copiado ? '#e8f5e9' : '#f4f6f8', action: copiar },
        { label: 'WhatsApp',          icon: '💬', color: '#25D366', bg: '#e8f8ee',  action: () => window.open(`https://wa.me/?text=${texto}`, '_blank') },
        { label: 'Telegram',          icon: '✈️', color: '#0088cc', bg: '#e8f4fb',  action: () => window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(titulo)}`, '_blank') },
        { label: 'Correo',            icon: '📧', color: '#e74c3c', bg: '#fdecea',  action: () => window.open(`mailto:?subject=${encodeURIComponent(titulo)}&body=${texto}`, '_blank') },
        { label: 'Google Classroom',  icon: '🎓', color: '#1565C0', bg: '#e3f2fd',  action: () => window.open(`https://classroom.google.com/share?url=${encodeURIComponent(url)}`, '_blank') },
    ];

    return (
        <div style={{ position:'fixed', inset:0, zIndex:9000, background:'rgba(0,0,0,0.55)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 }} onClick={onClose}>
            <div style={{ background:'white', borderRadius:20, width:'100%', maxWidth:360, padding:24, boxShadow:'0 20px 50px rgba(0,0,0,0.3)' }} onClick={e => e.stopPropagation()}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                    <h3 style={{ margin:0, color:'#2c3e50', fontSize:'1.05rem' }}>
                        {onVolver && <button onClick={onVolver} title="Elegir otra app" style={{ background:'none', border:'none', cursor:'pointer', color:'#64748b', fontSize:'0.85rem', padding:'0 8px 0 0', fontWeight:700 }}>← Otra app</button>}
                        Compartir{titulo ? `: ${titulo}` : ''}
                    </h3>
                    <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#95a5a6', fontSize:'1.2rem', padding:4 }}>✕</button>
                </div>
                <div style={{ display:'flex', gap:6, background:'#f1f5f9', borderRadius:12, padding:4, marginBottom:14 }}>
                    <button style={{ flex:1, padding:'8px 6px', borderRadius:9, border:'none', background:'white', boxShadow:'0 1px 4px rgba(0,0,0,0.12)', fontWeight:700, fontSize:'0.8rem', color:'#2c3e50', cursor:'default' }}>🔗 Enlace normal</button>
                    <button
                        onClick={() => configurable && setModo('editor')}
                        disabled={!configurable}
                        title={configurable ? 'Fija la configuración: el alumno solo juega y envía el resultado' : 'Próximamente para este juego'}
                        style={{ flex:1, padding:'8px 6px', borderRadius:9, border:'none', background:'transparent', fontWeight:700, fontSize:'0.8rem', color: configurable ? '#1565C0' : '#b0b8c4', cursor: configurable ? 'pointer' : 'not-allowed' }}>
                        ⚙️ Con configuración{!configurable && <span style={{ display:'block', fontSize:'0.66rem', fontWeight:600 }}>próximamente</span>}
                    </button>
                </div>
                <div style={{ background:'#f4f6f8', borderRadius:10, padding:'8px 12px', fontSize:'0.75rem', color:'#7f8c8d', wordBreak:'break-all', marginBottom:16 }}>{url}</div>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    {opciones.map(op => (
                        <button key={op.label} onClick={op.action}
                            style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', borderRadius:12, border:`1.5px solid ${op.color}22`, background:op.bg, cursor:'pointer', textAlign:'left', fontSize:'0.93rem', fontWeight:600, color:op.color }}>
                            <span style={{ fontSize:'1.2rem', width:24, textAlign:'center' }}>{op.icon}</span>
                            {op.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

// Vista alumno del profe (pikt.es/alumno/…): ver conRutaAlumno en LandingGamesInterno
const enVistaAlumno = () => /^\/alumno(\/|$)/i.test(window.location.pathname);

// Montado en la portada: al volver de una app abierta sin URL propia, deshace su /alumno/<id>
function RestaurarRutaAlumno({ rutaRef }) {
    // Solo si la ruta ya estaba apuntada al pintar la portada (vuelta de la app). La que apunta
    // checkURL al cargar /alumno/<id> llega después, y StrictMode repite este efecto y la deshacía.
    const alPintar = useRef(rutaRef.current);
    useEffect(() => {
        if (!alPintar.current) return;
        const r = rutaRef.current;
        if (!r) return;
        rutaRef.current = null;
        if (window.location.pathname + window.location.search === r.ruta) window.history.replaceState({}, '', r.anterior);
    }, [rutaRef]);
    return null;
}

function LandingGamesInterno({ onLoginRequest, onOpenQuestionSender, usuario = null }) {
    const t = useT();
    const rutaAlumnoRef = useRef(null);
    // checkURL vive en un efecto [] y necesita saber si hay sesión en cada popstate
    const usuarioRef = useRef(usuario);
    usuarioRef.current = usuario;
    // --- AÑADE ESTA LÍNEA AQUÍ ---
    const [zonaActiva, setZonaActiva] = useState('MAIN');
    // Página de juego (SpecificGamePage) para usuarios con sesión: el alumno
    // registrado y la vista-alumno del profe no pasan por el enrutado de Login,
    // así que la renderizamos aquí dentro.
    const [appPublicaActiva, setAppPublicaActiva] = useState(null);

    // --- AÑADE ESTE BLOQUE PARA ESCUCHAR LA URL ---
    useEffect(() => {
        const checkURL = () => {
            // /alumno/<app> (vista alumno del profe) se trata igual que /<app>
            const path = window.location.pathname.toLowerCase().replace('/', '').replace(/^alumno(\/|$)/, '');
            // Detectar recurso compartido de Sopa de Letras (?sopa=ID)
            const params = new URLSearchParams(window.location.search);
            const sopaId = params.get('sopa');
            if (sopaId) {
                getDoc(doc(db, 'resources', sopaId)).then(snap => {
                    if (snap.exists()) setJuegoActivo({ id: snap.id, ...snap.data() });
                }).catch(console.error);
                return;
            }
            if (params.get('pizarra')) {
                setGestionAula(true);
                return;
            }
            const gestionParam = params.get('gestion');
            if (gestionParam) {
                setGestionAula(true);
                return;
            }
            // Física: rutas /fisica y /fisica/<slug>
            if (path === 'fisica') { setSimuladoresFisica(true); setCalculadoraFisica(null); setPauFisica(false); return; }
            // PAU de Física y Química (Aragón) dentro de FyQ: /fisica/pau[?ej=|?vista=pdf]
            if (path === 'fisica/pau') { setSimuladoresFisica(true); setCalculadoraFisica(null); setPauFisica(true); return; }
            if (path === 'fisica/unidades') { setSimuladoresFisica(true); setCalculadoraFisica(null); setUnidadesFisica(true); return; }
            // Uso de la calculadora con los bloques de FyQ: /fisica/calculadora[/<bloque>][?item=]
            if (path === 'fisica/calculadora' || path.startsWith('fisica/calculadora/')) {
                setSimuladoresFisica(true); setCalculadoraFisica({ bloque: path.split('/')[2] || null, item: params.get('item') });
                return;
            }
            if (path.startsWith('fisica/')) {
                setCalculadoraFisica(null);
                const SLUG_MAP = { colisiones:'COLISIONES', planoinclinado:'PLANO_INCLINADO', tiroparabolico:'TIRO_PARABOLICO', caidalibre:'CAIDA_LIBRE', pendulo:'PENDULO', leydeohm:'LEY_OHM', enlacemoleculas:'ENLACE_MOLECULAS', ajustesreaccion:'AJUSTES_REACCION', caidaescalada:'CAIDA_ESCALADA', atomos:'ATOMOS', gaylusac:'GAY_LUSAC', eclipse:'ECLIPSE', sistemasolar:'SISTEMA_SOLAR', lluvia:'LLUVIA', laboratorio:'LABORATORIO' };
                const key = SLUG_MAP[path.slice(7)];
                setSimuladoresFisica(true);
                if (key) setSimuladorFisicaActivo(key);
                return;
            }

            // Herramienta de Lengua (sintaxis, ortografía…): /lenguacastellana. /lengua es la materia.
            if (path === 'lenguacastellana') { setJuegoActivo({ tipoJuego: 'SINTAXIS' }); return; }

            // PAU de Aragón por materias: /pau/ingles, /pau/frances, /pau/lengua, /pau/biologia y la conjunta /pau/todas
            if (path.startsWith('pau/') && PAU_RUTAS[path.slice(4)]) { setJuegoActivo({ tipoJuego: 'PAU_GRUPO', ...PAU_RUTAS[path.slice(4)] }); return; }

            // Vista directa por materia: pikt.es/mates, /lengua, /gyh, /tecno, /idiomas, /music, /bio, /fyq, /plastica
            if (MATERIA_SLUGS[path]) {
                setZonaActiva('MAIN'); setJuegoActivo(null); setSubzonaMath(null);
                setTabPrincipal('MATERIA');
                setMateriaActiva(MATERIA_SLUGS[path]);
                cargarRecursosPorMateria(MATERIA_SLUGS[path]);
                return;
            }

            const juegoParam = params.get('juego');
            if (juegoParam) {
                if (juegoParam.toLowerCase() === 'fisica')         { setSimuladoresFisica(true); return; }
                if (juegoParam.toLowerCase() === 'geografia')      { setGeografiaApp(true);   return; }
                if (juegoParam.toLowerCase() === 'imperios')       { setImperiosApp(true);    return; }
                if (juegoParam.toLowerCase() === 'quienesquien')   { setQuienEsQuienApp(true); return; }
                if (juegoParam.toLowerCase() === 'dinamicas')      { setDinamicasApp(true); return; }
                if (juegoParam.toLowerCase() === 'phishing')       { setPhishingApp(true); return; }
                if (juegoParam.toLowerCase() === 'quienhistorico') { setQuienHistoricoApp(true); return; }
                if (juegoParam.toLowerCase() === 'pizarra')        { setPizarraApp(true);     return; }
                if (juegoParam.toLowerCase() === 'manos')          { setQuizManosApp(true);   return; }
            if (juegoParam.toLowerCase() === 'avatar')         { setAvatarCuerpoApp(true); return; }
                if (juegoParam.toLowerCase() === 'biologia')       { setBiologiaApp(true);    return; }
                if (juegoParam.toLowerCase() === 'sintaxis' || juegoParam.toLowerCase() === 'lengua') { setJuegoActivo({ tipoJuego: 'SINTAXIS' }); return; }
                if (juegoParam.toLowerCase() === 'vistas_didricas') { setVistasDidricas(true); return; }
                if (juegoParam.toLowerCase() === 'situaciones_aprendizaje') { setSituacionesAprendizaje(true); return; }
                if (juegoParam.toLowerCase() === 'contabilidad') { setSituacionesAprendizaje(true); setSituacionActiva('CONTABILIDAD'); return; }
                if (juegoParam.toLowerCase() === 'empresasolar') { setSituacionesAprendizaje(true); setSituacionActiva('EMPRESA_SOLAR'); return; }
                if (juegoParam.toLowerCase() === 'linea_tiempo')    { setJuegoActivo({ tipoJuego: 'LINEA_TIEMPO' }); return; }
                let tourConfig = null;
                const tcParam = params.get('tourconfig');
                if (tcParam) {
                    try { tourConfig = JSON.parse(atob(tcParam)); } catch {}
                }
                let verbInitialConfig = null;
                const vcParam = params.get('verbconfig');
                if (vcParam) {
                    try { verbInitialConfig = JSON.parse(decodeURIComponent(Array.from(atob(vcParam)).map(c=>('%'+('00'+c.charCodeAt(0).toString(16)).slice(-2))).join(''))); } catch {}
                }
                const projParam = params.get('proj');
                const sharedProject = projParam
                    ? { id: projParam, role: params.get('role'), key: params.get('key') }
                    : null;
                setJuegoActivo({ tipoJuego: juegoParam.toUpperCase(), tourConfig, verbInitialConfig, sharedProject });
                return;
            }
            // Entrada directa a una sesión en vivo (QR del profesor): ?live=CODIGO
            const liveParam = params.get('live');
            if (liveParam) {
                setLiveJoinCode(liveParam.toUpperCase().trim());
                return;
            }
            const salaParam = params.get('sala');
            if (salaParam && /^\d{6}$/.test(salaParam)) {
                setPictoTabuInitCode(salaParam);
                setPictoTabuModal(true);
                return;
            }

            if (path === 'primaria') {
                setZonaActiva('MATH'); setSubzonaMath('PRIMARIA'); setJuegoActivo(null);
            } else if (path === 'primaria/oaoa') {
                setZonaActiva('MATH'); setSubzonaMath('PRIMARIA'); setJuegoActivo({ tipoJuego: 'MATES_OAOA' });
            } else if (path === 'primaria/patio' || path === 'primaria/patio/lengua') {
                setZonaActiva('MATH'); setSubzonaMath('PRIMARIA'); setJuegoActivo({ tipoJuego: 'PATIO_JUEGOS', materia: path.endsWith('/lengua') ? 'lengua' : 'mates' });
            } else if (path === 'primaria/feria') {
                setZonaActiva('MATH'); setSubzonaMath('PRIMARIA'); setJuegoActivo({ tipoJuego: 'FERIA_MATES', primaria: true });
            } else if (path === 'primaria/dinero') {
                setZonaActiva('MATH'); setSubzonaMath('PRIMARIA'); setJuegoActivo({ tipoJuego: 'DINERO', primaria: true });
            } else if (path === 'primaria/divisibilidad') {
                setZonaActiva('MATH'); setSubzonaMath('PRIMARIA'); setJuegoActivo({ tipoJuego: 'DIVISIBILIDAD' });
            } else if (path === 'primaria/bingo') {
                setZonaActiva('MATH'); setSubzonaMath('PRIMARIA'); setJuegoActivo({ tipoJuego: 'BINGO', desde: '/primaria', primaria: true });
            } else if (path === 'bingo') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'BINGO', desde: '/math_world' });
            } else if (path === 'primaria/menseki') {
                setZonaActiva('MATH'); setSubzonaMath('PRIMARIA'); setJuegoActivo({ tipoJuego: 'MENSEKI' });
            } else if (path === 'primaria/geometria/perimetro-area') {
                setZonaActiva('MATH'); setSubzonaMath('GEOMETRIA'); setJuegoActivo({ tipoJuego: 'GEO_PERIMETRO_AREA' });
            } else if (path === 'primaria/geometria/poliedros') {
                setZonaActiva('MATH'); setSubzonaMath('GEOMETRIA'); setJuegoActivo({ tipoJuego: 'GEO_VISOR_POLIEDROS' });
            } else if (path === 'primaria/geometria/unidades') {
                setZonaActiva('MATH'); setSubzonaMath('GEOMETRIA'); setJuegoActivo({ tipoJuego: 'GEO_UNIDADES' });
            } else if (path === 'primaria/geometria') {
                setZonaActiva('MATH'); setSubzonaMath('GEOMETRIA'); setJuegoActivo(null);
            } else if (path === 'feria') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'FERIA_MATES' });
            } else if (path === 'calculo') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'CALCULO' });
            } else if (path === 'fracciones') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'FRACCIONES' });
            } else if (path === 'primaria/fracciones') {
                setZonaActiva('MATH'); setSubzonaMath('PRIMARIA'); setJuegoActivo({ tipoJuego: 'FRACCIONES', primaria: true });
            } else if (path === 'trigonometria' || path === 'trigonometría') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'TRIGONOMETRIA' });
            } else if (path === 'pau' || path === 'evau' || path === 'ebau' || path === 'selectividad') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'PAU' });
            } else if (path === 'dibujotecnico' || path === 'dibujo_tecnico' || path === 'dibujo-tecnico') {
                setPlasticaApp('dibujo');
            } else if (path === 'derivadas') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'DERIVADAS' });
            } else if (path === 'geometrix') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'GEOMETRIX' });
            } else if (path === 'ecuaciones') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'ECUACIONES' });
            } else if (path === 'funciones') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'FUNCIONES' });
            } else if (path.includes('anal') && path.includes('tica')) {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'GEOMETRÍA_ANALÍTICA' });
            } else if (path === 'álgebra' || path === 'algebra') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'POLINOMIOS' });
            } else if (path === 'estadística' || path === 'estadistica') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'ESTADISTICA' });
            } else if (path === 'probabilidad') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'PROBABILIDAD' });
            } else if (path === 'duelo-piratas') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'DUELO_PIRATAS' });
            } else if (path === 'calculadora' || path.startsWith('calculadora/')) {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'CALCULADORA', bloque: path.split('/')[1] || null, item: params.get('item') });
            } else if (path === 'pizarras_verticales' || path === 'pizarrasverticales') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'PIZARRAS_VERTICALES' });
            } else if (path === 'potencias_raices' || path === 'potencias') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'POTENCIAS_RAICES' });
            } else if (path === 'ecuacion_sistemas' || path === 'sistemas') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'ECUACION_SISTEMAS' });
            } else if (path === 'polinomios') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'POLINOMIOS' });
            } else if (path === 'fichas/pasatiempos') {
                setJuegoActivo({ tipoJuego: 'FICHAS_PASATIEMPOS' });
            } else if (path.startsWith('fichas/') && MATERIA_DE_FICHAS[ALIAS_FICHAS[path.slice(7)] || path.slice(7)]) {
                setJuegoActivo({ tipoJuego: 'FICHAS_MATERIA', materia: ALIAS_FICHAS[path.slice(7)] || path.slice(7) });
            } else if (path === 'fichas' || path === 'primaria/fichas') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'FICHAS_MW', primaria: path.startsWith('primaria') });
            } else if (path === 'dinero') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'DINERO' });
            } else if (path === 'oca') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'OCA' });
            } else if (path === 'domino') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'DOMINO' });
            } else if (path === 'math_world') {
                setZonaActiva('MATH'); setSubzonaMath(null); setJuegoActivo(null);
            } else if (path === 'arkade') {
                setJuegoActivo({ tipoJuego: 'ARKADE' });
            } else if (path === 'dibujo') {
                setPlasticaApp(true);
            } else if (path === 'aula3d') {
                setAula3dApp('portada');
            } else if (path === 'micole') {
                setAula3dApp('cole');
            } else if (path === 'objeto3d') {
                setAula3dApp('objeto');
            } else if (path === 'escapecole') {
                setAula3dApp('escape');
            } else if (path === 'visor3d') {
                setVisor3dApp(true);
            } else if (path === 'esculpir') {
                setEsculpirApp(true);
            } else if (path === 'comic') {
                setComicApp(true);
            } else if (path === 'pdf' || path === 'imprimir') {
                setCentroPdf(true);
            } else if (path === 'pruebas' || path === 'pruebasoficiales') {
                setPruebasOficialesApp(true);
            } else if (path === 'moneyboard' || path === 'piktboard') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'MONEYBOARD' });
            } else if (path === 'conducir') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'CONDUCCION' });
            } else if (path === 'carreras' || path === 'racing3d') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'RACING3D' });
            } else if (path === 'mansion' || path === 'mansionpitagorica') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'MANSION_PITAGORICA' });
            } else if (path === 'arco' || path === 'tiroconarco') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'ARCO' });
            } else if (path === 'piktmatch') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'PIKT_MATCH' });
            } else if (path === 'exploracion' || path === 'misionespacial') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'EXPLORACION_ESPACIAL' });
            } else if (path === 'esqui' || path === 'slalom') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'ESQUI' });
            } else if (path === 'aviones' || path === 'avion') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'AVIONES' });
            } else if (path === 'ovni') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'OVNI' });
            } else if (path === 'corrector') {
                setCorrectorApp(true);
            } else if (path === 'retosemana') {
                setRetoSemanaApp(true);
            } else if (path === 'invasores') {
                setJuegoActivo({ tipoJuego: 'INVASORES' });
            } else if (path === 'vanila') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'VANILA' });
            } else if (path === 'labmicrobit') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'LAB_MICROBIT' });
            } else if (path === 'matesmandos') {
                setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'MATES_MANDOS' });
            } else if (path === 'patio' || path.startsWith('patio/')) {
                const m = path.split('/')[1];
                setJuegoActivo({ tipoJuego: 'PATIO_JUEGOS', desde: '/', materia: ['mates', 'lengua', 'naturales', 'sociales'].includes(m) ? m : null });
            } else if (path === 'sixseven') {
                setJuegoActivo({ tipoJuego: 'SIXSEVEN' });
            } else if (path === 'calamar') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'CALAMAR' });
            } else if (path === 'escaperoom') {
                setZonaActiva('MAIN'); setJuegoActivo({ tipoJuego: 'ESCAPE_HALLOWEEN' });
            } else if (path === 'mathlive') {
                // MathLive ya es parte de PiLive (bloque «Operaciones automáticas»)
                openById('THINKHOOT');
            } else if (path === '' || path === 'inicio') {
                setZonaActiva('MAIN'); setJuegoActivo(null); setSubzonaMath(null);
            } else if (!path.includes('/') && (enVistaAlumno() || (usuarioRef.current && APPS.some(a => a.id.toLowerCase() === path)))) {
                // /alumno/<id> puesto por conRutaAlumno, o enlace compartido pikt.es/<id> abierto
                // con sesión: se abre la misma app. Sin sesión la ruta la lleva Login (si se
                // abriera aquí, abrirJuegoBase haría pushState + popstate → bucle infinito).
                if (enVistaAlumno()) rutaAlumnoRef.current = { ruta: window.location.pathname + window.location.search, anterior: '/alumno' };
                openById(path.toUpperCase());
            }
        };
        checkURL();
        window.addEventListener('popstate', checkURL);
        return () => window.removeEventListener('popstate', checkURL);
    }, []);

    // (A) Auto-reconexión a una sesión en vivo tras recargar / perder conexión.
    // Si quedó una sesión guardada y la sala sigue activa, volvemos a entrar solos.
    useEffect(() => {
        let raw;
        try { raw = localStorage.getItem('pikt_live_session'); } catch (e) { return; }
        if (!raw) return;
        let s;
        try { s = JSON.parse(raw); } catch (e) { localStorage.removeItem('pikt_live_session'); return; }
        // Caduca a las 3 h para no reconectar a partidas viejas.
        if (!s?.sala || (Date.now() - (s.ts || 0)) > 3 * 60 * 60 * 1000) {
            try { localStorage.removeItem('pikt_live_session'); } catch (e) {}
            return;
        }
        // No pisar una entrada explícita por URL.
        const params = new URLSearchParams(window.location.search);
        if (params.get('sala') || params.get('live') || params.get('juego') || params.get('sopa') || params.get('gestion') || params.get('pizarra') || params.get('reto')) return;

        getDoc(doc(db, 'live_games', s.sala)).then(snap => {
            if (!snap.exists()) { try { localStorage.removeItem('pikt_live_session'); } catch (e) {} return; }
            const data = snap.data();
            const est = data.estado;
            if (est === 'LOBBY' || est === 'COUNTDOWN' || est === 'JUEGO') {
                setJoinLiveCode(s.sala);
                setJoinLiveName(s.nombre || 'Invitado');
                setJoinLiveTipoJuego(s.tipo || data.tipoJuego || '');
                setIsMathLiveAlumno(data.config?.isMathLive === true || data.tipoJuego === 'MATHLIVE');
                setLiveModeAlumno(true);
            } else {
                try { localStorage.removeItem('pikt_live_session'); } catch (e) {}
            }
        }).catch(() => {});
    }, []);



    const [modoBusqueda, setModoBusqueda] = useState('FILTROS');
    const [filtros, setFiltros] = useState({ tipoJuego: '', ciclo: '', tema: '', pais: '', region: '', poblacion: '', autor: '', orden: 'recientes' });
    const [mostrarMasFiltros, setMostrarMasFiltros] = useState(false);
    const [codigo, setCodigo] = useState('');
    const [resultados, setResultados] = useState([]);
    const [buscando, setBuscando] = useState(false);

    const [juegoActivo, setJuegoActivo] = useState(null);
    const [shareModal, setShareModal] = useState(null); // { url, titulo }
    // Botón compartir de las tarjetas de Primaria (en el flujo, arriba a la derecha)
    const btnCompartirPrimaria = (juegoId, ruta, titulo, color) => (
        <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '-18px -8px 0 0', height: 0 }}>
            <button onClick={e => { e.stopPropagation(); setShareModal({ url: `${window.location.origin}${ruta}`, titulo, juegoId }); }}
                title="Compartir" style={{ background: 'rgba(255,255,255,0.85)', border: 'none', borderRadius: 6, padding: '3px 5px', cursor: 'pointer', display: 'flex', alignItems: 'center', color, height: 22 }}>
                <Share2 size={13} />
            </button>
        </div>
    );
    const [infoModal, setInfoModal] = useState(null); // { info, name, color, emoji, img }
    const [tabPrincipal, setTabPrincipal] = useState('TODAS'); // 'TODAS' | 'MATERIA'
    const [materiaActiva, setMateriaActiva] = useState('MATEMATICAS');
    const [buscadorVisible, setBuscadorVisible] = useState(false); // búsqueda avanzada de recursos (filtros / código)
    const [buscadorGlobal, setBuscadorGlobal] = useState(false);   // 🔍 buscador de todo (BuscadorGlobal.jsx)
    useEffect(() => { // Ctrl+K / ⌘K abre el buscador
        const h = (e) => { if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K') && document.querySelector('[data-buscador-global]')) { e.preventDefault(); setBuscadorGlobal(true); } };
        window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, []);
    const [dueloPiratasSelector, setDueloPiratasSelector] = useState(false);
    const [dueloBuscarRecurso, setDueloBuscarRecurso] = useState(false);
    const [recursosPorMateria, setRecursosPorMateria] = useState({});
    const [cargandoRecursosMat, setCargandoRecursosMat] = useState(false);
    const [recursoParaElegir, setRecursoParaElegir] = useState(null);
    const [eligiendoModoPiLive, setEligiendoModoPiLive] = useState(null);
    const [configSoloPiLive, setConfigSoloPiLive] = useState(null);
    const [omninteractivo, setOmninteractivo] = useState(false);
    const [videoQuizz,     setVideoQuizz]     = useState(false);
    const [funcionesEjecutivas, setFuncionesEjecutivas] = useState(false);
    const [irregularVerbs,      setIrregularVerbs]      = useState(false);
    const [musicApp,            setMusicApp]            = useState(false);
    const [geografiaApp,        setGeografiaApp]        = useState(false);
    const [imperiosApp,         setImperiosApp]         = useState(false);
    const [comunidadesApp,      setComunidadesApp]      = useState(false);
    const [quienEsQuienApp,     setQuienEsQuienApp]     = useState(false);
    const [quienHistoricoApp,   setQuienHistoricoApp]   = useState(false);
    const [pizarraApp,          setPizarraApp]          = useState(false);
    const [quizManosApp,        setQuizManosApp]        = useState(false);
    const [avatarCuerpoApp,     setAvatarCuerpoApp]     = useState(false);
    const [orientacionApp,      setOrientacionApp]      = useState(false);
    const [phishingApp,         setPhishingApp]         = useState(false);
    const [correctorApp,        setCorrectorApp]        = useState(false);
    const [retoSemanaApp,       setRetoSemanaApp]       = useState(false);
    const [dinamicasApp,        setDinamicasApp]        = useState(false);
    const [biologiaApp,         setBiologiaApp]         = useState(false);
    const [visor3dApp,          setVisor3dApp]          = useState(false);
    const [aula3dApp,           setAula3dApp]           = useState(null); // portada conjunta 3D: 'portada' | 'visor' | 'cole' | 'objeto'
    const [esculpirApp,         setEsculpirApp]         = useState(false);
    const [comicApp,            setComicApp]            = useState(false);
    const [centroPdf,           setCentroPdf]           = useState(false); // 🖨️ Generar en PDF (/pdf)
    const [pruebasOficialesApp, setPruebasOficialesApp] = useState(false); // 📑 Pruebas oficiales (/pruebas): diagnóstico, PISA, PAU
    const [gestionAula,         setGestionAula]         = useState(() => { const p = new URLSearchParams(window.location.search); return !!(p.get('gestion') || p.get('pizarra')); });
    const [vistasDidricas,      setVistasDidricas]      = useState(false);
    const [plasticaApp,         setPlasticaApp]         = useState(false);
    const [situacionesAprendizaje, setSituacionesAprendizaje] = useState(false);
    const [situacionActiva,        setSituacionActiva]        = useState(null); // 'GRANJA' | ...
    const [miniAppCreator,      setMiniAppCreator]      = useState(false);
    const [simuladoresFisica,   setSimuladoresFisica]   = useState(false);
    const [simuladorFisicaActivo, setSimuladorFisicaActivo] = useState(null);
    const [panelSimFisica, setPanelSimFisica] = useState(null); // 'problemas' | 'ficha' dentro de un simulador de física
    const [unidadesFisica, setUnidadesFisica] = useState(false); // tarjeta «Cambio de unidades» del menú de Física (/fisica/unidades)
    const [calculadoraFisica, setCalculadoraFisica] = useState(null); // { bloque, item }: «Uso de la calculadora» del menú de Física (/fisica/calculadora)
    const [bancoFisica, setBancoFisica] = useState(false); // tarjeta «Banco de problemas» del menú de Física
    const [pauFisica, setPauFisica] = useState(false); // tarjeta «PAU Física y Química» del menú de Física (/fisica/pau)
    const simRaizRef = useRef(null); // contenedor del simulador abierto (captura para su ficha PDF)

    // Ancho de ventana para adaptar la interfaz en móvil (evita apelotonamiento)
    const [esMovilVista, setEsMovilVista] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 640);
    useEffect(() => {
        const onResize = () => setEsMovilVista(window.innerWidth <= 640);
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    // Estados alumno logueado
    const [vistaAlumno,    setVistaAlumno]    = useState('MAIN'); // 'MAIN' | 'RECORDS'
    const [records,        setRecords]        = useState([]);
    const [loadingRecords, setLoadingRecords] = useState(false);
    const [showPerfil,     setShowPerfil]     = useState(false);

    // Mis registros (historial local de partidas en el dispositivo)
    const [mostrarRegistros,  setMostrarRegistros]  = useState(false);
    const [registrosTipo,     setRegistrosTipo]     = useState(null); // null = todos; tipo concreto = ese juego
    const [resumenRegistros,  setResumenRegistros]  = useState(() => getResumenRegistros());
    const refrescarRegistros = () => setResumenRegistros(getResumenRegistros());
    // Las partidas son de quien usa el dispositivo: cambian al cambiar de nombre o al llegar de la cuenta
    useEffect(() => {
        window.addEventListener('pikt-progreso', refrescarRegistros);
        return () => window.removeEventListener('pikt-progreso', refrescarRegistros);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    // Al volver de un juego (juegoActivo pasa a null) recalculamos los registros locales.
    useEffect(() => { if (!juegoActivo) refrescarRegistros(); }, [juegoActivo]);
    // Imperios usa su propio estado (imperiosApp), no juegoActivo: refrescar al cerrarlo.
    useEffect(() => { if (!imperiosApp) refrescarRegistros(); }, [imperiosApp]);
    useEffect(() => { if (!plasticaApp) refrescarRegistros(); }, [plasticaApp]);
    useEffect(() => { if (!aula3dApp) refrescarRegistros(); }, [aula3dApp]); // el modo reto del visor guarda registros
    // ¿Quién es quién? usa su propio estado (quienEsQuienApp): refrescar al cerrarlo.
    useEffect(() => { if (!quienEsQuienApp) refrescarRegistros(); }, [quienEsQuienApp]);
    useEffect(() => { if (!quienHistoricoApp) refrescarRegistros(); }, [quienHistoricoApp]);
    useEffect(() => { if (!esculpirApp) refrescarRegistros(); }, [esculpirApp]);
    useEffect(() => { if (!comicApp) refrescarRegistros(); }, [comicApp]);
    useEffect(() => { if (!quizManosApp) refrescarRegistros(); }, [quizManosApp]);
    useEffect(() => { if (!avatarCuerpoApp) refrescarRegistros(); }, [avatarCuerpoApp]);
    useEffect(() => { if (!orientacionApp) refrescarRegistros(); }, [orientacionApp]);
    useEffect(() => { if (!phishingApp) refrescarRegistros(); }, [phishingApp]);
    useEffect(() => { if (!correctorApp) refrescarRegistros(); }, [correctorApp]);
    useEffect(() => { if (!retoSemanaApp) refrescarRegistros(); }, [retoSemanaApp]);
    useEffect(() => { if (!dinamicasApp) refrescarRegistros(); }, [dinamicasApp]);
    const totalRegistros = resumenRegistros.reduce((s, g) => s + g.count, 0);
    const [miAvatar] = useAvatarLocal();
    // Mapeo id-de-tarjeta → tipo-de-registro cuando no coinciden.
    const REGISTRO_TIPO_DE = { SINTAXIS: 'LENGUA', GEOMETRIX: 'GEOMETRIX_COMPUESTO', POLINOMIOS: 'ALGEBRA', MATES_OAOA: 'OAOA', MONEYBOARD: 'JEOPARDY', PATIO_JUEGOS: 'PATIO', SITUACIONES_APRENDIZAJE: 'EMPRESA_SOLAR', PLASTICA: 'DIBUJO_TECNICO', PRUEBAS_OFICIALES: 'DIAGNOSTICO' };
    // Tipos de registro que pertenecen a Math World (para el recuento agregado del portal).
    const MATH_WORLD_TIPOS = ['CALCULO','DINERO','FRACCIONES','DIVISIBILIDAD','ALGEBRA','OCA','OAOA','ECUACIONES','FUNCIONES','FUNCIONES_ANALISIS','GEOMETRIX_COMPUESTO','MATHLE'];

    const countRegistros = (tipo) => resumenRegistros.find(g => g.tipo === tipo)?.count || 0;

    // Badge genérico que renderiza el icono Pi-contento + xN y abre los registros.
    const badgePi = (count, onClick, titulo) => (
        <button onClick={onClick} title={titulo}
            style={{ position:'absolute', bottom:4, right:4, display:'flex', alignItems:'center', gap:2, background:'rgba(255,255,255,0.95)', border:'1px solid rgba(0,0,0,0.08)', borderRadius:20, padding:'1px 6px 1px 1px', cursor:'pointer', boxShadow:'0 1px 4px rgba(0,0,0,0.18)', zIndex:3, lineHeight:1 }}>
            <img src={imgPiContento} alt="" style={{ width:17, height:17, objectFit:'cover', borderRadius:'50%', background:'#fff' }} />
            <span style={{ fontWeight:800, fontSize:'0.68rem', color:'#1e272e' }}>x{count}</span>
        </button>
    );

    // Badge "Pi-contento xN" para una tarjeta de juego concreto.
    const piBadge = (juegoId, nombreJuego) => {
        const tipo = REGISTRO_TIPO_DE[juegoId] || juegoId;
        const count = countRegistros(tipo);
        if (!count) return null;
        return badgePi(count, e => { e.stopPropagation(); setRegistrosTipo(tipo); setMostrarRegistros(true); }, `Tus registros de ${nombreJuego || juegoId}`);
    };

    // Badge agregado para la tarjeta del portal Math World (suma de todos sus subjuegos).
    const piBadgeMathWorld = () => {
        const count = MATH_WORLD_TIPOS.reduce((s, t) => s + countRegistros(t), 0);
        if (!count) return null;
        return badgePi(count, e => { e.stopPropagation(); setRegistrosTipo(null); setMostrarRegistros(true); }, 'Partidas de Math World');
    };

    // Notificaciones del sistema (aprobación/rechazo mini-apps, etc.)
    const [notifs,       setNotifs]       = useState([]);
    const [showNotifs,   setShowNotifs]   = useState(false);

    useEffect(() => {
        if (!usuario?.uid) return;
        const q = query(
            collection(db, 'notificaciones'),
            where('uid', '==', usuario.uid)
        );
        const unsub = onSnapshot(q, snap => {
            const todas = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            const noLeidas = todas
                .filter(n => !n.leida)
                .sort((a, b) => (b.creadoEn?.seconds || 0) - (a.creadoEn?.seconds || 0));
            setNotifs(noLeidas);
        });
        return unsub;
    }, [usuario?.uid]);

    const marcarLeida = async (notifId) => {
        await updateDoc(doc(db, 'notificaciones', notifId), { leida: true });
    };

    const marcarTodasLeidas = () => {
        notifs.forEach(n => marcarLeida(n.id));
    };

    const cargarRecords = async () => {
        if (!usuario?.email) return;
        setLoadingRecords(true);
        try {
            const q = query(collection(db, 'ranking'), where('email', '==', usuario.email), orderBy('fecha', 'desc'));
            const snap = await getDocs(q);
            setRecords(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch(e) { console.error(e); }
        setLoadingRecords(false);
    };

    useEffect(() => {
        if (vistaAlumno === 'RECORDS') cargarRecords();
    }, [vistaAlumno]);

    const [subzonaMath, setSubzonaMath] = useState(null);

    // Estados Live Alumno
    const [liveModeAlumno, setLiveModeAlumno] = useState(false);
    const [joinLiveCode, setJoinLiveCode] = useState('');
    const [joinLiveName, setJoinLiveName] = useState('');
    const [isMathLiveAlumno, setIsMathLiveAlumno] = useState(false);
    const [joinLiveTipoJuego, setJoinLiveTipoJuego] = useState('');
    const [hostTipoJuego, setHostTipoJuego] = useState('');
    const [pictoTabuModal, setPictoTabuModal] = useState(false);
    const [pictoTabuInitCode, setPictoTabuInitCode] = useState('');
    const [joinLiveHostId, setJoinLiveHostId] = useState(null);
    // Entrada directa a una sesión en vivo por QR / enlace: pikt.es/?live=CODIGO
    const [liveJoinCode, setLiveJoinCode] = useState('');
    // Estados Live Host (Presentador)
    const [liveModeHost, setLiveModeHost] = useState(false);
    const [hostRoomCode, setHostRoomCode] = useState('');
    const [isMathLiveHost, setIsMathLiveHost] = useState(false);

    // Paginación de la búsqueda (20 + «Ver más»): buscador en curso y lo ya mostrado
    const paginaRef = useRef(null);
    const [hayMas, setHayMas] = useState(false);
    const [cargandoMas, setCargandoMas] = useState(false);
    const verMas = async () => {
        const p = paginaRef.current;
        if (!p || cargandoMas) return;
        setCargandoMas(true);
        try {
            const { items, fin } = await p.buscador.siguiente();
            p.profe = [...p.profe, ...p.preparar(items)];
            setResultados([...p.profe, ...p.extras]);
            setHayMas(!fin);
        } catch (e) { console.error(e); }
        setCargandoMas(false);
    };

    // Filtro de recursos públicos (lo usan buscar() y el buscador global por texto)
    const crearFiltroRecursos = (filtros) => (r) => {
            if (r.tipoJuego === 'QUESTION_SENDER') return false;

            const isTerminado = r.isFinished === true || r.config?.isFinished === true;
            if (!isTerminado) return false;

            // Filtro Tipo Juego
            if (filtros.tipoJuego) {
                if (filtros.tipoJuego === 'THINKHOOT') {
                    // incluye los antiguos MathLive (PiLive con operaciones) y los recursos de 4 respuestas de otros juegos
                    if (!esJuegoEnVivo(r) && !tieneCuatroRespuestas(r)) return false;
                } else if (filtros.tipoJuego === 'CAZABURBUJAS') {
                    if (r.tipoJuego !== 'CAZABURBUJAS' && r.tipoJuego !== 'PIKATRON') return false;
                } else if (filtros.tipoJuego === 'SOPA' || filtros.tipoJuego === 'WORDLE') {
                    if (r.tipoJuego !== 'SOPA' && r.tipoJuego !== 'WORDLE') return false;
                } else {
                    if (r.tipoJuego !== filtros.tipoJuego) return false;
                }
            }

            // --- NUEVA LÓGICA DE BÚSQUEDA DE TEMA ---
            if (filtros.tema) {
                const search = filtros.tema;

                // 1. Buscar en Título
                const matchTitulo = checkFuzzyMatch(r.titulo, search);
                // 2. Buscar en Temas (campo texto)
                const matchTemas = checkFuzzyMatch(r.temas, search);
                // 3. Buscar en Nombres de Hojas (dentro del array)
                const matchHojas = r.hojas && r.hojas.some(h => checkFuzzyMatch(h.nombreHoja, search));

                // Si no coincide ninguno, descartamos
                if (!matchTitulo && !matchTemas && !matchHojas) return false;
            }
            // ----------------------------------------

            if (filtros.ciclo) {
                const fc = cleanText(filtros.ciclo);
                const matchC = Array.isArray(r.ciclo) ? r.ciclo.some(c => cleanText(c) === fc) : cleanText(r.ciclo) === fc;
                const matchCfg = Array.isArray(r.config?.ciclo) ? r.config.ciclo.some(c => cleanText(c) === fc) : cleanText(r.config?.ciclo) === fc;
                if (!matchC && !matchCfg) return false;
            }
            if (filtros.pais && !cleanText(r.pais).includes(cleanText(filtros.pais))) return false;
            if (filtros.region && !cleanText(r.region).includes(cleanText(filtros.region))) return false;
            if (filtros.poblacion && !cleanText(r.poblacion).includes(cleanText(filtros.poblacion))) return false;
            if (filtros.autor && !cleanText(r.profesorNombre).includes(cleanText(filtros.autor))) return false;

            return true;
    };

    // buscar({ codigo }) → desde el buscador global: entra con ese código y abre el recurso directamente
    const buscar = async (opciones) => {
        const codigoGlobal = typeof opciones?.codigo === 'string' ? opciones.codigo : null;
        setBuscando(true);
        setResultados([]);
        setHayMas(false);
        const ref = collection(db, 'resources');

        try {
            if (codigoGlobal || modoBusqueda === 'CODIGO') {
                // ... (ESTA PARTE DEL CÓDIGO SE QUEDA IGUAL) ...
                const codigoLimpio = (codigoGlobal || codigo).toUpperCase().trim();
                if (!codigoLimpio) { alert("Introduce un código."); setBuscando(false); return; }

                // Código de una ficha PDF (F + 6): abre el juego con las preguntas de la ficha, en su orden
                if (/^F[A-HJ-NP-Z2-9]{6}$/.test(codigoLimpio)) {
                    window.location.href = `/?fc=${codigoLimpio}`;
                    return;
                }

                if (codigoLimpio.length === 6) {
                    const salaRef = doc(db, "live_games", codigoLimpio);
                    const salaSnap = await getDoc(salaRef);
                    if (salaSnap.exists()) {
                        const data = salaSnap.data();
                        let nombre = prompt("¡Sesión en vivo encontrada! Introduce tu nombre para entrar:");
                        while (nombre && nombre.trim() !== '' && !validarNombre(nombre).ok) {
                            nombre = prompt(validarNombre(nombre).mensaje + "\n\nIntroduce tu nombre para entrar:");
                        }
                        if (nombre && nombre.trim() !== '') {
                            setJoinLiveCode(codigoLimpio);
                            setJoinLiveName(nombre.trim());
                            setJoinLiveTipoJuego(data.tipoJuego || '');
                            setIsMathLiveAlumno(data.config?.isMathLive === true || data.tipoJuego === 'MATHLIVE');
                            setLiveModeAlumno(true);
                        }
                    } else alert("No existe ninguna sesión en vivo con ese código.");
                    setBuscando(false);
                    return;
                }

                let q = query(ref, where("accessCode", "==", codigoLimpio));
                let snap = await getDocs(q);

                if (!snap.empty) {
                    const r = { ...snap.docs[0].data(), id: snap.docs[0].id };
                    if (codigoGlobal) procesarClickTarjeta(r);
                    else setResultados([r]);
                } else {
                    const qSender = query(ref, where("hojasCodes", "array-contains", codigoLimpio));
                    const snapSender = await getDocs(qSender);
                    if (!snapSender.empty) {
                        // ¡ENCONTRADO!
                        // En lugar de llamar a una función externa, activamos el componente localmente
                        // Pasamos un objeto especial como 'juegoActivo' para que el render sepa qué mostrar
                        const recursoEncontrado = {
                            ...snapSender.docs[0].data(),
                            id: snapSender.docs[0].id,
                            tipoJuego: 'QUESTION_SENDER',
                            codigoInicial: codigoLimpio // ¡Pasamos el código que escribió el alumno!
                        };

                        setJuegoActivo(recursoEncontrado);
                        setBuscando(false);
                        return; // Cortamos aquí para que abra directo
                    }
                    else { alert("Código no encontrado."); }
                }

            } else {
                // --- BÚSQUEDA POR FILTROS: de 20 en 20 («Ver más»), en el orden elegido ---
                const pasaFiltros = crearFiltroRecursos(filtros);
                // Con el filtro «📡 Live», los recursos de 4 respuestas de otros juegos salen como PiLive (copia)
                const preparar = (lista) => (filtros.tipoJuego === 'THINKHOOT' ? lista.map(r => (esJuegoEnVivo(r) ? r : comoPiLive(r))) : lista);
                const buscador = crearBuscador({ orden: filtros.orden || 'recientes', filtro: pasaFiltros });
                paginaRef.current = { buscador, preparar, profe: [], extras: [] };
                const { items, fin } = await buscador.siguiente();
                const filtrados = preparar(items);

                const temaMate = cleanText(filtros.tema);
                const buscarMate = !temaMate || temaMate.includes('matematica') || temaMate.includes('mates') || temaMate.includes('calculo');
                const buscarJuego = !filtros.tipoJuego || filtros.tipoJuego === 'MATHLE';

                if (buscarMate && buscarJuego) {
                    filtrados.unshift(FAKE_MATHLE);
                }
                // Recursos PiKT del juego elegido, detrás de los de los profesores (siempre al final de la lista)
                const conPikt = juegoAdmitePikt(filtros.tipoJuego)
                    ? await conRecursosPikt(filtrados, filtros.tipoJuego, filtros)
                    : filtrados;
                paginaRef.current.profe = filtrados;
                paginaRef.current.extras = conPikt.filter(r => !filtrados.includes(r));
                if (conPikt.length === 0) alert("No se encontraron recursos con esos filtros.");
                setResultados(conPikt);
                setHayMas(!fin);
            }
        } catch (e) { console.error(e); alert("Error en búsqueda."); }
        setBuscando(false);
    };
    // En vista alumno, las apps que se abren sin cambiar la URL (Pasapalabra, Robótica…)
    // dejan /alumno/<id>, que checkURL sabe reabrir; al volver a la portada se deshace.
    // Banco de recursos + fichas PDF: es la ruta pública /banco de App.jsx (PaginaBanco)
    const abrirBancoRecursos = () => {
        window.history.pushState({}, '', '/banco');
        window.dispatchEvent(new CustomEvent('pikt-abrir-ruta', { detail: 'banco' }));
    };

    // Tarjeta «Idiomas»: abre la vista por materia de Idiomas (Listening, Irregular Verbs, Enigmic, VaniLa…)
    const abrirIdiomas = () => {
        setZonaActiva('MAIN'); setJuegoActivo(null); setSubzonaMath(null);
        setTabPrincipal('MATERIA');
        setMateriaActiva('IDIOMAS');
        cargarRecursosPorMateria('IDIOMAS');
        window.history.pushState({}, '', '/idiomas');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Tarjetas de «🛠️ Herramientas Clase» (también las usa el buscador global de la portada)
    const herramientasClase = () => [
            // ── Reto de la semana (destacado)
            { id: 'RETO_SEMANA', label: 'Reto de la semana', emoji: '🔥', color: '#ee5a24', action: () => { setRetoSemanaApp(true); window.history.pushState({}, '', '/retosemana'); }, shareable: true, shareUrl: `${window.location.origin}/retosemana` },
            // ── Gestión del aula
            { id: 'GESTION_AULA', label: 'Gestión Aula', emoji: '🏫', color: '#e67e22', action: () => setGestionAula(true), shareable: true, shareUrl: `${basePublica()}?gestion=menu` },
            { id: 'CENTRO_PDF', label: 'Generar en PDF', emoji: '🖨️', color: '#6D28D9', action: () => { setCentroPdf(true); window.history.pushState({}, '', '/pdf'); }, shareable: true, shareUrl: `${window.location.origin}/pdf` },
            { id: 'PRUEBAS_OFICIALES', label: 'Pruebas oficiales', emoji: '📑', color: '#0f766e', action: () => { setPruebasOficialesApp(true); window.history.pushState({}, '', '/pruebas'); }, shareable: true, shareUrl: `${window.location.origin}/pruebas` },
            { id: 'PIZARRA_TEMATICA',    label: 'Pizarra temática',     emoji: '🎬', color: '#0ea5e9', action: () => { setPizarraApp(true); window.history.pushState({}, '', '/pizarra'); }, shareable: true, shareUrl: `${window.location.origin}/pizarra` },
            { id: 'COMUNIDADES', label: 'Comunidades', emoji: '👥', color: '#1565C0', action: () => { setComunidadesApp(true); window.history.pushState({}, '', '/comunidades'); }, shareable: true, shareUrl: `${window.location.origin}/comunidades` },
            { id: 'QUESTION_SENDER', label: 'Q-Sender',        emoji: '📮',  color: '#2c3e50', action: () => setJuegoActivo({ tipoJuego: 'QUESTION_SENDER' }), shareable: true },
            { id: 'QUIEN_ES_QUIEN',      label: '¿Quién es quién?',     emoji: '🕵️', color: '#7c3aed', action: () => { setQuienEsQuienApp(true); window.history.pushState({}, '', '/quienesquien'); }, shareable: true, shareUrl: `${window.location.origin}/quienesquien` },
            { id: 'DINAMICAS_AULA',      label: 'Dinámicas de aula',    emoji: '🎉', color: '#ec4899', action: () => { setDinamicasApp(true); window.history.pushState({}, '', '/dinamicas'); }, shareable: true, shareUrl: `${window.location.origin}/dinamicas` },
            // ── Banco de recursos y materias
            { id: 'BANCO_RECURSOS', label: 'Banco de recursos', emoji: '📚', color: '#3949ab', action: abrirBancoRecursos, shareable: true, shareUrl: `${window.location.origin}/banco` },
            { id: 'MATH_WORLD_PORTAL', label: 'Math World',    emoji: 'π', img: ICONO_PI, color: '#009688', action: () => abrirJuego('MATH_WORLD_PORTAL'), shareable: true, shareUrl: `${window.location.origin}/math_world` },
            { id: 'SINTAXIS',        label: 'Lengua',          emoji: '📖',  color: '#3498db', action: () => setJuegoActivo({ tipoJuego: 'SINTAXIS' }), shareable: true, shareUrl: `${window.location.origin}/lenguacastellana` },
            { id: 'IDIOMAS', label: 'Idiomas', emoji: '🌐', color: '#1565C0', action: abrirIdiomas, shareable: true, shareUrl: `${window.location.origin}/idiomas` },
            { id: 'BIOLOGIA',            label: 'Biología',             emoji: '🔬', color: '#16a34a', action: () => setBiologiaApp(true),  shareable: true },
            { id: 'GEOGRAFIA',           label: 'Geografía',            emoji: '🌍', color: '#0d9488', action: () => setGeografiaApp(true), shareable: true },
            { id: 'SIMULADORES_FISICA', label: 'Física y Química', emoji: '🔭', color: '#e74c3c', action: () => { setSimuladoresFisica(true); window.history.pushState({}, '', '/fisica'); }, shareable: true, shareUrl: `${window.location.origin}/fisica` },
            // ── Historia
            { id: 'IMPERIOS',            label: 'Imperios',             emoji: '🏛️', color: '#b45309', action: () => { setImperiosApp(true); window.history.pushState({}, '', '/imperios'); }, shareable: true, shareUrl: `${window.location.origin}/imperios` },
            { id: 'QUIEN_HISTORICO',     label: '¿Quién es quién? histórico', emoji: '🧐', color: '#8e44ad', action: () => { setQuienHistoricoApp(true); window.history.pushState({}, '', '/quienhistorico'); }, shareable: true, shareUrl: `${window.location.origin}/quienhistorico` },
            { id: 'LINEA_TIEMPO', label: 'Línea del Tiempo', emoji: '🕰️', color: '#2980b9', action: () => setJuegoActivo({ tipoJuego: 'LINEA_TIEMPO' }), shareable: true, shareUrl: `${basePublica()}?juego=linea_tiempo` },
            // ── Espacio, 3D y dibujo técnico
            { id: 'SOLAR_SYSTEM',        label: 'Sistema Solar',        emoji: '🪐', color: '#3B82F6', action: () => setJuegoActivo({ tipoJuego: 'SOLAR_SYSTEM' }), shareable: true },
            { id: 'VISOR_3D', label: 'Visor 3D y Mi cole', emoji: '🧊', color: '#0d9488', action: () => { setAula3dApp('portada'); window.history.pushState({}, '', '/aula3d'); }, shareable: true, shareUrl: `${window.location.origin}/aula3d` },
            { id: 'ESCULPIR_3D', label: 'Taller de escultura', emoji: '🗿', color: '#b45309', action: () => { setEsculpirApp(true); window.history.pushState({}, '', '/esculpir'); }, shareable: true, shareUrl: `${window.location.origin}/esculpir` },
            { id: 'PLASTICA', label: 'Plástica', emoji: '🎨', color: '#AD1457', action: () => { setPlasticaApp(true); window.history.pushState({}, '', '/dibujo'); }, shareable: true, shareUrl: `${window.location.origin}/dibujo` },
            // ── Música, tecnología y creación
            { id: 'MUSICA',              label: 'Música',               emoji: '🎵', color: '#8b5cf6', action: () => setMusicApp(true), shareable: true },
            { id: 'ROBOTICA_BLOQUES', label: 'Programación y robótica', emoji: '🤖', color: '#0EA5E9', action: () => setJuegoActivo({ tipoJuego: 'ROBOTICA_BLOQUES' }), shareable: true, shareUrl: `${basePublica()}?juego=robotica_bloques` },
            { id: 'COMIC', label: 'Creador de cómics', emoji: '💬', color: '#e84393', action: () => { setComicApp(true); window.history.pushState({}, '', '/comic'); }, shareable: true, shareUrl: `${window.location.origin}/comic` },
            // ── Contenido interactivo
            { id: 'OMNINTERACTIVE',  label: 'Omninteractive',  emoji: '📚',  color: '#6D28D9', action: () => setOmninteractivo(true), shareable: true },
            { id: 'VIDEOQUIZZ',      label: 'VideoQuizz',      emoji: '🎬',  color: '#DC2626', action: () => setVideoQuizz(true), shareable: true },
            { id: 'ETIQUETAS',       label: 'EtiquetaMe',      img: imgEtiquetas, color: '#e74c3c', action: () => abrirJuego('ETIQUETAS'), shareable: true },
            // ── Cuerpo, movimiento y comunicación
            { id: 'QUIZ_MANOS',          label: 'Quiz con los dedos',   emoji: '✋', color: '#7c3aed', action: () => { setQuizManosApp(true); window.history.pushState({}, '', '/manos'); }, shareable: true, shareUrl: `${window.location.origin}/manos` },
            { id: 'AVATAR_CUERPO',       label: 'Avatar en movimiento', emoji: '🕺', color: '#0891b2', action: () => { setAvatarCuerpoApp(true); window.history.pushState({}, '', '/avatar'); }, shareable: true, shareUrl: `${window.location.origin}/avatar` },
            { id: 'LENGUA_SIGNOS',   label: 'Lengua Signos',   emoji: '🤟',  color: '#2563EB', action: () => setJuegoActivo({ tipoJuego: 'LENGUA_SIGNOS' }), shareable: true },
            { id: 'ORIENTACION',         label: 'Orientación',          emoji: '🚩', color: '#c026d3', action: () => { setOrientacionApp(true); window.history.pushState({}, '', '/orientacion'); }, shareable: true, shareUrl: `${window.location.origin}/orientacion` },
            // ── Evaluación
            { id: 'CORRECTOR',           label: 'Corrector de exámenes', emoji: '📝', color: '#0f766e', action: () => { setCorrectorApp(true); window.history.pushState({}, '', '/corrector'); }, shareable: true, shareUrl: `${window.location.origin}/corrector` },
            // ── Competencia digital
            { id: 'PHISHING',            label: '¿Phishing o legítimo?', emoji: '🎣', color: '#5b5bd6', action: () => { setPhishingApp(true); window.history.pushState({}, '', '/phishing'); }, shareable: true, shareUrl: `${window.location.origin}/phishing` },
            // ── Desarrollo y programación didáctica
            { id: 'FUNCIONES_EJECUTIVAS', label: 'Funciones Ejecutivas', emoji: '🧠', color: '#FF5722', action: () => setFuncionesEjecutivas(true), shareable: true },
            { id: 'SITUACIONES_APRENDIZAJE', label: 'Situaciones de Aprendizaje', emoji: '🌱', color: '#15803d', action: () => setSituacionesAprendizaje(true), shareable: true, shareUrl: `${basePublica()}?juego=situaciones_aprendizaje` },
            // Listening, Irregular Verbs y Enigmic están dentro de «Idiomas» (vista por materia /idiomas)
    ];

    // ── Buscador global de la portada (BuscadorGlobal.jsx): juegos, herramientas, materias ──
    const irRuta = (ruta) => { window.history.pushState({}, '', ruta); window.dispatchEvent(new Event('popstate')); };
    const abrirMateria = (id) => {
        setZonaActiva('MAIN'); setJuegoActivo(null); setSubzonaMath(null);
        setTabPrincipal('MATERIA');
        setMateriaActiva(id);
        cargarRecursosPorMateria(id);
        if (MATERIA_ROUTE[id]) window.history.pushState({}, '', `/${MATERIA_ROUTE[id]}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const entradasBuscador = () => {
        const out = [], vistos = new Set();
        const info = (id) => {
            const g = GAME_INFO[id];
            return g ? [g.descripcion, g.tipoPreguntas, (g.materias || []).join(' '), (g.etapas || []).join(' ')].join(' ') : '';
        };
        const meter = (e) => { if (vistos.has(e.id)) return; vistos.add(e.id); out.push({ grupo: 'APPS', ...e }); };
        const descApp = (id) => APPS.find(a => a.id === id)?.desc || '';
        herramientasClase().forEach(t => meter({ id: t.id, etiqueta: 'Herramienta', nombre: t.label, emoji: t.emoji, img: t.img, color: t.color, desc: descApp(t.id), texto: info(t.id), abrir: () => conRutaAlumno(t.id, t.action) }));
        APPS.filter(a => !a.comingSoon).forEach(a => meter({
            id: a.id, etiqueta: a.isLive ? 'En vivo' : a.isMath ? 'Math World' : a.isHerramienta ? 'Herramienta' : 'Juego',
            nombre: a.name.replace(/_/g, ' '), emoji: a.emoji, img: a.img, color: a.color, desc: a.desc, texto: info(a.id), abrir: () => abrirJuego(a.id),
        }));
        Object.values(EXTRA_TOOLS).forEach(t => meter({ id: t.id, etiqueta: 'Herramienta', nombre: t.name, emoji: t.emoji, color: t.color, texto: info(t.id), abrir: () => openById(t.id) }));
        appsMathWorldCompartir().primaria.forEach(p => meter({ id: p.id, etiqueta: 'Primaria', nombre: p.label, emoji: p.emoji, color: '#8e5cff', texto: `primaria ${info(p.id)}`, abrir: () => irRuta(p.ruta) }));
        MATERIAS_CONFIG.forEach(m => out.push({
            id: `MAT_${m.id}`, grupo: 'MATERIAS', etiqueta: 'Materia', nombre: m.label, emoji: m.emoji, color: m.color,
            desc: `Juegos, herramientas y recursos de ${m.label}`, texto: (m.keywords || []).join(' '), abrir: () => abrirMateria(m.id),
        }));
        return out;
    };
    // Recursos públicos para el buscador global: se leen una vez (los más jugados) y se filtran allí
    const cargarRecursosBuscador = async () => {
        const b = crearBuscador({ orden: 'jugados', filtro: crearFiltroRecursos({}), porPagina: 400, lote: 100 });
        const { items } = await b.siguiente();
        return items;
    };
    // Un generador del catálogo de PDF: los que viven aquí se abren directamente; el resto, dentro de /pdf
    const abrirItemPdf = (item) => {
        if (item.accion?.ir) { irDesdePdf(item.accion.ir); return; }
        window.history.pushState({}, '', '/pdf');
        setCentroPdf({ item: item.id });
    };
    const irDesdePdf = (destino) => {
        // Abre el generador elegido; al salir de él se vuelve a la página principal
        setCentroPdf(false);
        const RUTAS = { trigonometria: '/trigonometria', derivadas: '/derivadas', pau: '/pau?vista=pdf', paufq: '/fisica/pau?vista=pdf', pauidiomas: '/pau/ingles?vista=pdf', paulengua: '/pau/lengua?vista=pdf', paubio: '/pau/biologia?vista=pdf', invasores: '/invasores', ovni: '/ovni', conducir: '/conducir', escape: '/escaperoom', calculadora: '/calculadora', pizarras: '/pizarras_verticales', menseki: '/primaria/menseki', bingo: '/bingo', patio: '/patio', fisica: '/fisica', laboratorio: '/fisica/laboratorio', comic: '/comic', oca: '/oca', domino: '/domino' };
        if (RUTAS[destino]) { irRuta(RUTAS[destino]); return; }
        window.history.pushState({}, '', '/');
        if (destino === 'puzzle') setJuegoActivo({ tipoJuego: 'PUZZLE_IMAGENES' });
        else if (destino === 'gestion') setGestionAula(true);
        else if (destino === 'orientacion') { setOrientacionApp(true); window.history.pushState({}, '', '/orientacion'); }
        else if (destino === 'corrector') { setCorrectorApp(true); window.history.pushState({}, '', '/corrector'); }
        else if (destino === 'quienesquien') { setQuienEsQuienApp(true); window.history.pushState({}, '', '/quienesquien'); }
        else if (destino === 'dinamicas') { setDinamicasApp(true); window.history.pushState({}, '', '/dinamicas'); }
        else if (destino === 'comunidades') { setComunidadesApp(true); window.history.pushState({}, '', '/comunidades'); }
        else if (destino === 'empresasolar') { setSituacionesAprendizaje(true); setSituacionActiva('EMPRESA_SOLAR'); }
    };

    const conRutaAlumno = (id, abrir) => {
        const antes = window.location.pathname + window.location.search;
        abrir();
        if (!enVistaAlumno() || window.location.pathname + window.location.search !== antes) return;
        const ruta = `/alumno/${id.toLowerCase()}`;
        if (antes === ruta) return; // reapertura desde checkURL tras recargar
        window.history.pushState({}, '', ruta);
        rutaAlumnoRef.current = { ruta, anterior: antes };
    };

    const abrirJuego = (appId) => conRutaAlumno(appId, () => abrirJuegoBase(appId));
    const abrirJuegoBase = (appId) => {

        // Climbing: abre una pestaña nueva con el hub (trivial de escalada + simulador de caída)
        if (appId === 'CLIMBING') {
            window.open('/escalada', '_blank');
            return;
        }

            // Si pinchan en el portal, cambiamos de pantalla y CREAMOS LA URL
        if (appId === 'MATH_WORLD_PORTAL') {
            setZonaActiva('MATH');
            window.history.pushState({}, '', '/math_world');
            return;
        }

        // Karting: lanzar directamente (la pantalla previa busca los recursos)
        if (appId === 'KARTINGED') {
            setJuegoActivo({ tipoJuego: 'KARTINGED' });
            return;
        }

        if (appId === 'KARTINGED_MULTI') {
            window.history.pushState({}, '', '/carreras');
            setJuegoActivo({ tipoJuego: 'RACING3D' });
            return;
        }

        if (appId === 'RACING3D') {
            window.history.pushState({}, '', '/carreras');
            setJuegoActivo({ tipoJuego: 'RACING3D' });
            return;
        }
        if (appId === 'ARCO') {
            window.history.pushState({}, '', '/arco');
            setJuegoActivo({ tipoJuego: 'ARCO' });
            return;
        }
        if (appId === 'PIKT_MATCH') {
            window.history.pushState({}, '', '/piktmatch');
            setJuegoActivo({ tipoJuego: 'PIKT_MATCH' });
            return;
        }
        if (appId === 'EXPLORACION_ESPACIAL') {
            window.history.pushState({}, '', '/exploracion');
            setJuegoActivo({ tipoJuego: 'EXPLORACION_ESPACIAL' });
            return;
        }
        if (appId === 'ESQUI') {
            window.history.pushState({}, '', '/esqui');
            setJuegoActivo({ tipoJuego: 'ESQUI' });
            return;
        }
        if (appId === 'AVIONES') {
            window.history.pushState({}, '', '/aviones');
            setJuegoActivo({ tipoJuego: 'AVIONES' });
            return;
        }
        if (appId === 'MANSION_PITAGORICA') {
            window.history.pushState({}, '', '/mansion');
            setJuegoActivo({ tipoJuego: 'MANSION_PITAGORICA' });
            return;
        }

        if (appId === 'VISOR_3D') {
            window.history.pushState({}, '', '/aula3d');
            setAula3dApp('portada');
            return;
        }

        if (appId === 'COMIC') {
            window.history.pushState({}, '', '/comic');
            setComicApp(true);
            return;
        }

        if (appId === 'ESCULPIR_3D') {
            window.history.pushState({}, '', '/esculpir');
            setEsculpirApp(true);
            return;
        }

        if (appId === 'ENIGMIC') {
            window.history.pushState({}, '', '/enigmic');
            setJuegoActivo({ tipoJuego: 'ENIGMIC' });
            return;
        }

        if (appId === 'INVASORES') {
            window.history.pushState({}, '', '/invasores');
            setJuegoActivo({ tipoJuego: 'INVASORES', desdeMath: zonaActiva === 'MATH' });
            return;
        }

        if (appId === 'CONDUCCION') {
            window.history.pushState({}, '', '/conducir');
            setJuegoActivo({ tipoJuego: 'CONDUCCION' });
            return;
        }
        if (appId === 'OVNI') {
            window.history.pushState({}, '', '/ovni');
            setJuegoActivo({ tipoJuego: 'OVNI' });
            return;
        }

        if (appId === 'VANILA') {
            window.history.pushState({}, '', '/vanila');
            setJuegoActivo({ tipoJuego: 'VANILA' });
            return;
        }

        if (appId === 'LAB_MICROBIT') {
            window.history.pushState({}, '', '/labmicrobit');
            setJuegoActivo({ tipoJuego: 'LAB_MICROBIT' });
            return;
        }

        if (appId === 'MATES_MANDOS') {
            window.history.pushState({}, '', '/matesmandos');
            setJuegoActivo({ tipoJuego: 'MATES_MANDOS' });
            return;
        }

        if (appId === 'PATIO_JUEGOS') {
            window.history.pushState({}, '', '/patio');
            setJuegoActivo({ tipoJuego: 'PATIO_JUEGOS', desde: '/' });
            return;
        }
        if (appId === 'BINGO') {
            window.history.pushState({}, '', '/bingo');
            const enMateria = zonaActiva !== 'MATH' && tabPrincipal === 'MATERIA' && MATERIA_ROUTE[materiaActiva];
            // desde Idiomas se entra directamente en el bingo de vocabulario
            setJuegoActivo({ tipoJuego: 'BINGO', desde: zonaActiva === 'MATH' ? '/math_world' : enMateria ? `/${enMateria}` : '/', modo: enMateria && materiaActiva === 'IDIOMAS' ? 'VOCAB' : enMateria && materiaActiva === 'MATEMATICAS' ? 'MATES' : null });
            return;
        }
        if (appId === 'SIXSEVEN') {
            window.history.pushState({}, '', '/sixseven');
            setJuegoActivo({ tipoJuego: 'SIXSEVEN', desdeMath: zonaActiva === 'MATH' });
            return;
        }

        if (appId === 'BUNKER') {
            window.history.pushState({}, '', '/bunker');
            setJuegoActivo({ tipoJuego: 'BUNKER' });
            return;
        }

        if (appId === 'MONEYBOARD') {
            window.history.pushState({}, '', '/moneyboard');
            setJuegoActivo({ tipoJuego: 'MONEYBOARD' });
            return;
        }

        if (appId === 'CALAMAR') {
            window.history.pushState({}, '', '/calamar');
            setJuegoActivo({ tipoJuego: 'CALAMAR' });
            return;
        }

        if (appId === 'ESCAPE_HALLOWEEN') {
            window.history.pushState({}, '', '/escaperoom');
            // sin sesión se abre desde App: así iniciar sesión al guardar no desmonta el editor
            if (!usuario) { window.dispatchEvent(new CustomEvent('pikt-abrir-ruta', { detail: 'escaperoom' })); return; }
            setJuegoActivo({ tipoJuego: 'ESCAPE_HALLOWEEN' });
            return;
        }

        if (appId === 'STORYCUBES') {
            setJuegoActivo({ tipoJuego: 'STORYCUBES' });
            return;
        }

        if (appId === 'PUZZLE_IMAGENES') {
            setJuegoActivo({ tipoJuego: 'PUZZLE_IMAGENES' });
            return;
        }

        if (appId === 'FUTBOLQUIZZ') {
            setJuegoActivo({ tipoJuego: 'FUTBOLQUIZZ' });
            return;
        }

        if (appId === 'ARKADE') {
            window.history.pushState({}, '', '/arkade');
            setJuegoActivo({ tipoJuego: 'ARKADE' });
            return;
        }

        if (appId === 'RETOS') {
            setJuegoActivo({ tipoJuego: 'RETOS' });
            return;
        }

        if (appId === 'PROBABILIDAD') {
            setJuegoActivo({ tipoJuego: 'PROBABILIDAD' });
            return;
        }

        if (appId === 'EAE') {
            setPictoTabuModal(true);
            return;
        }

        if (appId === 'TRIVIAL') {
            window.history.pushState({}, '', '?juego=trivial');
            setJuegoActivo({ tipoJuego: 'TRIVIAL' });
            return;
        }

        if (appId === 'DUELO_PIRATAS_RECURSO') {
            setDueloPiratasSelector(true);
            return;
        }

        if (appId === 'ETIQUETAS') {
            setJuegoActivo({ tipoJuego: 'ETIQUETAS' });
            return;
        }

        // Juegos de palabra: se lanzan directamente en modo libre (igual que el
        // atajo de la página pública, que ya los abre sin recurso)
        if (appId === 'WORDLE' || appId === 'SOPA' || appId === 'AHORCADO') {
            setJuegoActivo({ tipoJuego: appId, juegoLibre: true });
            return;
        }

        // Lengua (id histórico SINTAXIS): «/lengua» es la vista por materia, así que se abre aquí.
        if (appId === 'SINTAXIS') {
            if (window.location.pathname.toLowerCase() !== '/lenguacastellana') window.history.pushState({}, '', '/lenguacastellana');
            setJuegoActivo({ tipoJuego: 'SINTAXIS' });
            return;
        }

        const appInfo = APPS.find(a => a.id === appId);

        if (appId === 'PAU_INGLES' || appId === 'PAU_FRANCES') {
            const slug = appId === 'PAU_INGLES' ? 'ingles' : 'frances';
            window.history.pushState({}, '', `/pau/${slug}`);
            setJuegoActivo({ tipoJuego: 'PAU_GRUPO', ...PAU_RUTAS[slug] });
            return;
        }

        if (appId === 'PAU') {
            window.history.pushState({}, '', '/pau');
            setJuegoActivo({ tipoJuego: 'PAU' });
            return;
        }

        if (appId === 'PIZARRAS_VERTICALES') {
            window.history.pushState({}, '', '/pizarras_verticales');
            setJuegoActivo({ tipoJuego: 'PIZARRAS_VERTICALES' });
            return;
        }

        if (appId === 'CALCULADORA') {
            window.history.pushState({}, '', '/calculadora');
            setJuegoActivo({ tipoJuego: 'CALCULADORA' });
            return;
        }

        // Para apps de Math World (isMath), activar el juego directamente
        if (appInfo?.isMath) {
            setJuegoActivo({ tipoJuego: appId });
            return;
        }

        if (appInfo) {
            // Con sesión (alumno registrado / vista-alumno del profe) no hay
            // enrutado por URL como en Login: renderizamos la página aquí.
            if (usuario) {
                setAppPublicaActiva(appInfo);
                return;
            }
            // Ya estamos en esa ruta (llamada desde checkURL): no volver a avisar o se entra en bucle
            const ruta = `/${appInfo.name.toLowerCase()}`;
            if (window.location.pathname.toLowerCase() === ruta) return;
            window.history.pushState({}, '', ruta);
            window.dispatchEvent(new Event('popstate'));
        }
    };

    // Abre cualquier herramienta o juego por su ID (usado en vista por materia)
    const openById = (id) => {
        const TOOL_ACTIONS = {
LENGUA_SIGNOS:      () => setJuegoActivo({ tipoJuego: 'LENGUA_SIGNOS' }),
            SINTAXIS:           () => setJuegoActivo({ tipoJuego: 'SINTAXIS' }),
            LISTENING:          () => setJuegoActivo({ tipoJuego: 'LISTENING' }),
            OMNINTERACTIVE:     () => setOmninteractivo(true),
            VIDEOQUIZZ:         () => setVideoQuizz(true),
            FUNCIONES_EJECUTIVAS: () => setFuncionesEjecutivas(true),
            IRREGULAR_VERBS:    () => setIrregularVerbs(true),
            SOLAR_SYSTEM:       () => setJuegoActivo({ tipoJuego: 'SOLAR_SYSTEM' }),
            MUSICA:             () => setMusicApp(true),
            GEOGRAFIA:          () => setGeografiaApp(true),
            IMPERIOS:           () => setImperiosApp(true),
            QUIEN_ES_QUIEN:     () => setQuienEsQuienApp(true),
            QUIEN_HISTORICO:    () => setQuienHistoricoApp(true),
            PIZARRA_TEMATICA:   () => setPizarraApp(true),
            BANCO_RECURSOS:     () => abrirBancoRecursos(),
            QUIZ_MANOS:         () => setQuizManosApp(true),
            AVATAR_CUERPO:      () => setAvatarCuerpoApp(true),
            ORIENTACION:        () => { setOrientacionApp(true); window.history.pushState({}, '', '/orientacion'); },
            PHISHING:           () => { setPhishingApp(true); window.history.pushState({}, '', '/phishing'); },
            CORRECTOR:          () => { setCorrectorApp(true); window.history.pushState({}, '', '/corrector'); },
            DINAMICAS_AULA:     () => { setDinamicasApp(true); window.history.pushState({}, '', '/dinamicas'); },
            BIOLOGIA:           () => setBiologiaApp(true),
            GESTION_AULA:       () => setGestionAula(true),
            CENTRO_PDF:         () => { setCentroPdf(true); window.history.pushState({}, '', '/pdf'); },
            PRUEBAS_OFICIALES:  () => { setPruebasOficialesApp(true); window.history.pushState({}, '', '/pruebas'); },
            VISTAS_DIDRICAS:    () => setVistasDidricas(true),
            PLASTICA:           () => { setPlasticaApp(true); window.history.pushState({}, '', '/dibujo'); },
            DIBUJO_TECNICO:     () => { setPlasticaApp('dibujo'); window.history.pushState({}, '', '/dibujotecnico'); },
            MINIAPP_CREATOR:    () => setMiniAppCreator(true),
            SIMULADORES_FISICA: () => { setSimuladoresFisica(true); window.history.pushState({}, '', '/fisica'); },
            QUESTION_SENDER:    () => setJuegoActivo({ tipoJuego: 'QUESTION_SENDER' }),
            LINEA_TIEMPO:       () => setJuegoActivo({ tipoJuego: 'LINEA_TIEMPO' }),
            ROBOTICA_BLOQUES:   () => setJuegoActivo({ tipoJuego: 'ROBOTICA_BLOQUES' }),
        };
        if (TOOL_ACTIONS[id]) conRutaAlumno(id, TOOL_ACTIONS[id]);
        else abrirJuego(id);
    };

    const cargarRecursosPorMateria = async (materiaId) => {
        if (recursosPorMateria[materiaId] !== undefined) return;
        const materia = MATERIAS_CONFIG.find(m => m.id === materiaId);
        if (!materia) return;
        setCargandoRecursosMat(true);
        try {
            const ref = collection(db, 'resources');
            const q = query(ref, orderBy('fechaCreacion', 'desc'), limit(150));
            const snap = await getDocs(q);
            const todos = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            const filtrados = todos.filter(r => {
                const temas = cleanText(r.temas || '') + ' ' + cleanText(r.titulo || '');
                return materia.keywords.some(kw => temas.includes(cleanText(kw)));
            });
            if (materiaId === 'MATEMATICAS' && !filtrados.find(r => r.id === 'fake-mathle')) {
                filtrados.unshift(FAKE_MATHLE);
            }
            setRecursosPorMateria(prev => ({ ...prev, [materiaId]: filtrados }));
        } catch (e) {
            console.error(e);
            setRecursosPorMateria(prev => ({ ...prev, [materiaId]: [] }));
        }
        setCargandoRecursosMat(false);
    };

    const getToolData = (id) => APPS.find(a => a.id === id) || EXTRA_TOOLS[id] || null;

    const lanzarComoGestor = async (r, hojaForzada = null) => {
        if (!window.confirm("¿Quieres iniciar una sesión en vivo como presentador de este juego?")) return;
        try {
            const sala = Math.floor(100000 + Math.random() * 900000).toString();
            const limitePreguntas = parseInt(r.config?.numPreguntas) || 10;
            let pool = [];
            if (hojaForzada) {
                pool = hojaForzada.preguntas ? [...hojaForzada.preguntas] : [];
            } else if (r.hojas) {
                r.hojas.forEach(h => pool.push(...(h.preguntas || [])));
            }

            if (r.config?.aleatorio !== false) pool.sort(() => Math.random() - 0.5);

            if (!pool.length && !tieneOperaciones(r)) return alert("El recurso no tiene preguntas válidas.");

            const pFin = pool.slice(0, limitePreguntas).map(p => {
                if (r.tipo !== 'PRO' && r.tipo !== 'OLYMPIC' && r.tipoJuego !== 'OLYMPICLIVE') {
                    return { ...p, q: p.pregunta, a: p.correcta || p.respuesta, tipo: (p.incorrectas?.length > 0) ? 'MULTIPLE' : 'SIMPLE', opcionesFijas: (p.incorrectas?.length > 0) ? [p.correcta || p.respuesta, ...p.incorrectas].sort(() => Math.random() - 0.5) : [] };
                }
                return p;
            });

            await setDoc(doc(db, "live_games", sala), {
                hostId: "host_invitado_" + Date.now(),
                recursoId: r.id || 'temp_id',
                recursoTitulo: r.titulo,
                hojaNombre: hojaForzada ? (hojaForzada.nombreHoja || hojaForzada.nombre || '') : '',
                profesorNombre: "Profe Invitado",
                config: r.config || {},
                preguntas: pFin,
                estado: 'LOBBY',
                indicePregunta: 0,
                jugadores: {},
                respuestasRonda: {},
                timestamp: new Date(),
                tipoJuego: r.tipoJuego
            });

            setHostRoomCode(sala);
            setIsMathLiveHost(r.config?.isMathLive === true || r.tipoJuego === 'MATHLIVE');
            setHostTipoJuego(r.tipoJuego);
            setLiveModeHost(true);
        } catch (error) {
            console.error("Error lanzando host:", error);
            alert("Hubo un error al crear la sala.");
        }
    };

    const procesarClickTarjeta = (r) => {
        contarJugada(r); // ranking «🔥 Más jugados» (una vez por recurso y sesión)
        if ((r.tipoJuego === 'THINKHOOT' || r.tipoJuego === 'MATHLIVE') && esJuegoEnVivo(r)) setEligiendoModoPiLive(r);
        else if (esJuegoEnVivo(r)) lanzarComoGestor(r);
        else if (r.tipoJuego === 'CAZABURBUJAS' || r.tipoJuego === 'PIKATRON' || r.tipoJuego === 'WORDLE' || r.tipoJuego === 'SOPA') setRecursoParaElegir(r);
        else if (r.tipoJuego === 'ETIQUETAS') setJuegoActivo(r);
        else if (r.tipoJuego === 'LINEA_TIEMPO') setJuegoActivo(r);
        else if (r.tipoJuego === 'KARTINGED') setJuegoActivo(r);
        else setJuegoActivo(r);
    };

    // --- RENDERIZADO DE JUEGOS A PANTALLA COMPLETA ---

    // 0. Página específica de juego (usuario con sesión: registrado / vista-alumno).
    //    A pantalla completa para no quedar limitada por el contenedor centrado.
    if (appPublicaActiva) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9000, overflowY: 'auto', background: '#f0f2f5' }}>
            <SpecificGamePage
                appData={appPublicaActiva}
                usuario={usuario}
                onLoginRequest={onLoginRequest}
                onHome={() => setAppPublicaActiva(null)}
            />
        </div>
    );

    // 1. Host (Profesor/Gestor)
    if (liveModeHost && hostRoomCode) {
        const tempUser = usuario || { uid: "host_invitado_" + Date.now(), displayName: "Profe Invitado", email: null };
        // --- CORRECCIÓN: USAMOS EL ESTADO ---
        if (hostTipoJuego === 'OLYMPICLIVE') return <OlympicLive isHost={true} codigoSala={hostRoomCode} usuario={tempUser} onExit={() => setLiveModeHost(false)} />;
        // ------------------------------------

        if (isMathLiveHost) return <MathLive isHost={true} codigoSala={hostRoomCode} usuario={tempUser} onExit={() => setLiveModeHost(false)} />;
        if (hostTipoJuego === 'EAE') return <ExpresionArtEscri isHost={true} codigoSala={hostRoomCode} usuario={tempUser} onExit={() => setLiveModeHost(false)} />;
        return <ThinkHootGame isHost={true} codigoSala={hostRoomCode} usuario={tempUser} onExit={() => setLiveModeHost(false)} />;
    }
    if (liveModeAlumno) {
        // Usamos la verdad absoluta de la base de datos, o el de la app si no está
        const tipoFinal = (typeof joinLiveTipoJuego !== 'undefined' && joinLiveTipoJuego) ? joinLiveTipoJuego : (typeof appData !== 'undefined' ? appData.id : '');

        if (tipoFinal === 'DINAMICA_SEMAFORO') return <Suspense fallback={null}><SemaforoAlumno codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} /></Suspense>;
        if (tipoFinal === 'OLYMPICLIVE') return <OlympicLive isHost={false} codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} />;
        if (tipoFinal === 'MATHLIVE' || isMathLiveAlumno) return <MathLive isHost={false} codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} />;
        if (tipoFinal === 'EAE') return <ExpresionArtEscri isHost={false} codigoSala={joinLiveCode} usuario={{ uid: joinLiveHostId || null, displayName: joinLiveName, email: null }} onExit={() => { setLiveModeAlumno(false); setJoinLiveHostId(null); }} />;
        if (tipoFinal === 'LISTENING') return <Listening codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} />;
        if (tipoFinal === 'ESCAPE_HALLOWEEN') return <EscapeHalloween codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} />;
        if (tipoFinal === 'CALAMAR') return <JuegoCalamar codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} />;

        return <ThinkHootGame isHost={false} codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} />;
    }

    
    if (videoQuizz) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
            <VideoQuizzApp onBack={() => setVideoQuizz(false)} />
        </div>
    );

    if (funcionesEjecutivas) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
            <FuncionesEjecutivas onBack={() => setFuncionesEjecutivas(false)} />
        </div>
    );

    if (irregularVerbs) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#0f0f1a', overflowY: 'auto' }}>
            <button onClick={() => setIrregularVerbs(false)} style={{ position: 'fixed', top: 14, left: 14, zIndex: 10000, background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>
                ← Volver
            </button>
            <IrregularVerbsTest />
        </div>
    );

    if (musicApp || juegoActivo?.tipoJuego === 'MUSICA') return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
            <MusicApp onBack={() => { setMusicApp(false); setJuegoActivo(null); }} usuario={usuario} />
        </div>
    );

    if (geografiaApp) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
            <GeografiaApp onBack={() => setGeografiaApp(false)} />
        </div>
    );

    if (imperiosApp) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
            <ImperiosGame onBack={() => { setImperiosApp(false); window.history.pushState({}, '', '/'); }} />
        </div>
    );

    if (aula3dApp) return (
        <Suspense fallback={null}>
            <Aula3D inicio={aula3dApp} usuario={usuario} onExit={() => { setAula3dApp(null); window.history.pushState({}, '', '/'); }} />
        </Suspense>
    );

    if (visor3dApp) return (
        <Visor3D usuario={usuario} onExit={() => { setVisor3dApp(false); window.history.pushState({}, '', '/'); }} />
    );

    if (comicApp) return (
        <ComicCreator onExit={() => { setComicApp(false); window.history.pushState({}, '', '/'); }} />
    );

    if (centroPdf) return (
        <CentroPdf
            onExit={() => { setCentroPdf(false); window.history.pushState({}, '', '/'); }}
            onIr={irDesdePdf}
            itemInicial={typeof centroPdf === 'object' ? centroPdf.item : null}
        />
    );

    if (pruebasOficialesApp) return (
        <Suspense fallback={null}><PruebasOficiales onExit={() => { setPruebasOficialesApp(false); window.history.pushState({}, '', '/'); }} /></Suspense>
    );

    if (esculpirApp) return (
        <Esculpir3D onExit={() => { setEsculpirApp(false); window.history.pushState({}, '', '/'); }} />
    );

    if (comunidadesApp) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
            <ComunidadesPublico onExit={() => { setComunidadesApp(false); window.history.pushState({}, '', '/'); }} />
        </div>
    );

    if (quienEsQuienApp) return (
        <QuienEsQuien usuario={usuario} onExit={() => { setQuienEsQuienApp(false); window.history.pushState({}, '', '/'); }} />
    );

    if (quienHistoricoApp) return (
        <QuienEsQuienHistorico onExit={() => { setQuienHistoricoApp(false); window.history.pushState({}, '', '/'); }} />
    );
    if (quizManosApp) return <Suspense fallback={null}><QuizManos onExit={() => { setQuizManosApp(false); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (dinamicasApp) return <Suspense fallback={null}><DinamicasAula onExit={() => { setDinamicasApp(false); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (phishingApp) return <Suspense fallback={null}><PhishingQuiz onExit={() => { setPhishingApp(false); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (orientacionApp) return <Suspense fallback={null}><Orientacion onExit={() => { setOrientacionApp(false); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (retoSemanaApp) return <Suspense fallback={null}><RetoSemana onExit={() => { setRetoSemanaApp(false); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (correctorApp) return <Suspense fallback={null}><CorrectorExamenes onExit={() => { setCorrectorApp(false); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (avatarCuerpoApp) return <Suspense fallback={null}><AvatarCuerpo onExit={() => { setAvatarCuerpoApp(false); window.history.pushState({}, '', '/'); }} /></Suspense>;
    if (pizarraApp) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f1f5f9', overflow: 'auto', padding: '54px 12px 20px' }}>
            <button onClick={() => { setPizarraApp(false); window.history.pushState({}, '', '/'); }}
                style={{ position: 'fixed', top: 12, left: 12, zIndex: 10000, padding: '8px 14px', borderRadius: 10, border: 'none', background: '#fff', color: '#334155', fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
                ← Volver
            </button>
            <PizarraApp />
        </div>
    );

    if (biologiaApp) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
            <BiologiaApp onBack={() => setBiologiaApp(false)} />
        </div>
    );

    if (gestionAula) return (
        <HerramientasClase onExit={() => setGestionAula(false)} />
    );

    if (plasticaApp) return (
        <PlasticaHub inicial={plasticaApp === 'dibujo' ? 'dibujo' : null} onExit={() => { setPlasticaApp(false); window.history.pushState({}, '', '/'); }} />
    );

    if (vistasDidricas) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto' }}>
            <VistasDidricas onBack={() => setVistasDidricas(false)} />
        </div>
    );

    if (situacionesAprendizaje) {
        if (situacionActiva === 'GRANJA') return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f4fbf4', overflowY: 'auto' }}>
                <button onClick={() => setSituacionActiva(null)} style={{ position: 'fixed', top: 14, right: 14, zIndex: 10000, background: '#15803d', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>← Situaciones</button>
                <GranjaInteractiva />
            </div>
        );
        if (situacionActiva === 'CONTABILIDAD') return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f1f5f9', overflowY: 'auto' }}>
                <ContabilidadSuper onBack={() => setSituacionActiva(null)} />
            </div>
        );
        if (situacionActiva === 'EMPRESA_SOLAR') return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#fffbeb', overflowY: 'auto' }}>
                <Suspense fallback={<CargandoChunk />}><EmpresaSolar onBack={() => setSituacionActiva(null)} /></Suspense>
            </div>
        );
        return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f4fbf4', overflowY: 'auto' }}>
                <button onClick={() => setSituacionesAprendizaje(false)} style={{ position: 'fixed', top: 14, right: 14, zIndex: 10000, background: '#15803d', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>← Volver</button>
                <div style={{ width: '100%', maxWidth: 900, margin: '0 auto', padding: '60px 20px 40px' }}>
                    <div style={{ textAlign: 'center', marginBottom: 40 }}>
                        <div style={{ fontSize: 70, marginBottom: 10 }}>🌱</div>
                        <h1 style={{ color: '#15803d', fontSize: '3rem', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Situaciones de Aprendizaje</h1>
                        <p style={{ color: '#666', fontSize: '1.2rem', marginTop: 10 }}>Contextos reales para aplicar lo aprendido</p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 25, paddingBottom: 40 }}>
                        <div
                            onClick={() => setSituacionActiva('GRANJA')}
                            style={{ background: '#E8F5E9', borderRadius: 20, padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #2E7D32' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{ fontSize: 50, marginBottom: 15 }}>🚜</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#2E7D32', fontSize: '1.4rem' }}>Granja Interactiva</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Resuelve retos de matemáticas, ciencias y proporcionalidad gestionando una granja.</p>
                        </div>
                        <div
                            onClick={() => setSituacionActiva('CONTABILIDAD')}
                            style={{ background: '#E0F2F1', borderRadius: 20, padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #0f766e' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{ fontSize: 50, marginBottom: 15 }}>🏪📒</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#0f766e', fontSize: '1.4rem' }}>Contabilidad del supermercado</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Lleva las cuentas de un mes: asientos en el Debe y el Haber, IVA del 4, 10 y 21 %, luz, alquiler y la nómina del empleado.</p>
                        </div>
                        <div
                            onClick={() => setSituacionActiva('EMPRESA_SOLAR')}
                            style={{ background: '#FEF3C7', borderRadius: 20, padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #d97706' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{ fontSize: 50, marginBottom: 15 }}>☀️🏠</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#b45309', fontSize: '1.4rem' }}>Mi empresa de placas solares</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Crea tu empresa y su logo, diseña la instalación para el tejado de un cliente, calcula la producción, el presupuesto, la batería y la amortización.</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (miniAppCreator) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#0f172a', overflowY: 'auto' }}>
            <button onClick={() => setMiniAppCreator(false)} style={{ position: 'fixed', top: 12, left: 12, zIndex: 10000, background: '#1e293b', color: '#fff', border: '1px solid #334155', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 14 }}>← Volver</button>
            <MiniAppCreator onAbrirViewer={(id) => window.open(`/?miniapp=${id}`, '_blank')} />
        </div>
    );

    if (simuladoresFisica) {
        const SIMS = [
            { key: 'LABORATORIO',       slug: 'laboratorio',       label: 'Laboratorio 3D de experimentos', emoji: '🧪', color: '#22d3ee', desc: 'Experimentos caseros paso a paso en 3D + ficha PDF con los pasos', comp: LaboratorioExperimentos },
            { key: 'COLISIONES',        slug: 'colisiones',        label: 'Colisiones',         emoji: '💥', color: '#e74c3c', desc: 'Colisiones elásticas e inelásticas',   comp: SimuladorColisiones },
            { key: 'PLANO_INCLINADO',   slug: 'planoinclinado',    label: 'Plano Inclinado',    emoji: '📐', color: '#3498db', desc: 'Fuerzas en planos inclinados',           comp: SimuladorPlanoInclinado },
            { key: 'TIRO_PARABOLICO',   slug: 'tiroparabolico',    label: 'Tiro Parabólico',    emoji: '🏹', color: '#27ae60', desc: 'Movimiento parabólico de proyectiles',  comp: SimuladorTiroParabolico },
            { key: 'CAIDA_LIBRE',       slug: 'caidalibre',        label: 'Caída Libre',        emoji: '⬇️', color: '#9b59b6', desc: 'Caída libre y gravedad',                comp: SimuladorCaidaLibre },
            { key: 'PENDULO',           slug: 'pendulo',           label: 'Péndulo',            emoji: '⏱️', color: '#f39c12', desc: 'Oscilaciones del péndulo simple',       comp: SimuladorPendulo },
            { key: 'LEY_OHM',           slug: 'leydeohm',          label: 'Ley de Ohm',         emoji: '⚡', color: '#1abc9c', desc: 'Circuitos y ley de Ohm',               comp: SimuladorLeyDeOhm },
            { key: 'ENLACE_MOLECULAS',  slug: 'enlacemoleculas',   label: 'Enlace de Moléculas',emoji: '⚛️', color: '#8b5cf6', desc: 'Pizarra de enlace químico',             comp: EnlaceMoleculas },
            { key: 'AJUSTES_REACCION',  slug: 'ajustesreaccion',   label: 'Ajuste de Reacción', emoji: '🧪', color: '#e67e22', desc: 'Ajusta coeficientes estequiométricos',  comp: AjustesReacciones },
            { key: 'CAIDA_ESCALADA',    slug: 'caidaescalada',     label: 'Caída en Escalada',  emoji: '🧗', color: '#0ea5e9', desc: 'Simulación de caída en escalada deportiva', comp: CaidaEscalada },
            { key: 'ATOMOS',            slug: 'atomos',            label: 'Átomos Interactivos',emoji: '⚛️', color: '#6366f1', desc: 'Modelo 3D del átomo + test de partículas',  comp: SimuladorAtomos },
            { key: 'GAY_LUSAC',         slug: 'gaylusac',          label: 'Ley de Gay-Lussac',  emoji: '🌡️', color: '#dc2626', desc: 'Presión y temperatura en volumen constante', comp: GayLusac },
            { key: 'ECLIPSE',           slug: 'eclipse',           label: 'Eclipse Solar',      emoji: '🌒', color: '#f59e0b', desc: 'Modelo 3D Sol–Tierra–Luna + vista del eclipse', comp: SimuladorEclipse },
            { key: 'SISTEMA_SOLAR',     slug: 'sistemasolar',      label: 'Sistema Solar y Leyes de Newton', emoji: '🪐', color: '#6366f1', desc: 'Planetas 3D a escala, órbitas, galaxia, leyes de Newton y tests', comp: SimuladorSistemaSolar },
            { key: 'LLUVIA',            slug: 'lluvia',            label: 'Lluvia acumulada',   emoji: '🌧️', color: '#38bdf8', desc: 'Precipitación real de 24 h, semana, mes y año (Open-Meteo)', comp: Precipitaciones },
        ];

        const volverAlMenu = () => { setSimuladorFisicaActivo(null); setPanelSimFisica(null); window.history.pushState({}, '', '/fisica'); };
        const volverAlInicio = () => { setSimuladoresFisica(false); setUnidadesFisica(false); setCalculadoraFisica(null); setPauFisica(false); window.history.pushState({}, '', '/'); };
        const abrirSim = (sim) => { setSimuladorFisicaActivo(sim.key); window.history.pushState({}, '', `/fisica/${sim.slug}`); };

        if (bancoFisica) return <Suspense fallback={<CargandoChunk />}><BancoProblemasFisica onVolver={() => setBancoFisica(false)} /></Suspense>;
        if (pauFisica) return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto', background: '#f8fafc' }}>
                <Suspense fallback={<CargandoChunk />}><PAU grupo="fq" onExit={() => { setPauFisica(false); window.history.pushState({}, '', '/fisica'); }} /></Suspense>
            </div>
        );
        if (unidadesFisica) return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto', background: '#f8fafc' }}>
                <Suspense fallback={<CargandoChunk />}><CambioUnidades contexto="fisica" onExit={() => { setUnidadesFisica(false); window.history.pushState({}, '', '/fisica'); }} /></Suspense>
            </div>
        );

        if (calculadoraFisica) return (
            <Suspense fallback={<CargandoChunk />}>
                <UsoCalculadora key={`${calculadoraFisica.bloque}-${calculadoraFisica.item}`} rutaBase="/fisica/calculadora"
                    bloques={['fisica', 'quimica', 'cientifica', 'constantes', 'trigonometria', 'logaritmos', 'potencias', 'combinadas']}
                    bloqueInicial={calculadoraFisica.bloque} itemInicial={calculadoraFisica.item}
                    onExit={() => { setCalculadoraFisica(null); window.history.pushState({}, '', '/fisica'); }}
                    onIrApp={(ruta) => {
                        setCalculadoraFisica(null);
                        if (!ruta.startsWith('/fisica')) setSimuladoresFisica(false); // app de Math World
                        window.history.pushState({}, '', ruta); window.dispatchEvent(new Event('popstate'));
                    }} />
            </Suspense>
        );

        if (simuladorFisicaActivo) {
            const sim = SIMS.find(s => s.key === simuladorFisicaActivo);
            const Comp = sim?.comp;
            const simUrl = `${window.location.origin}/fisica/${sim?.slug}`;
            return (
                <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto', background: '#0f0f1a' }}>
                    <div style={{ position: 'fixed', top: 12, left: 12, zIndex: 10001, display: 'flex', gap: 8 }}>
                        <button onClick={volverAlMenu} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 10, padding: '8px 16px', color: 'white', cursor: 'pointer', fontWeight: 700, backdropFilter: 'blur(6px)' }}>
                            ← Volver
                        </button>
                        <button onClick={() => setShareModal({ url: simUrl, titulo: sim?.label })} title={simUrl} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 10, padding: '8px 12px', color: 'white', cursor: 'pointer', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.85rem' }}>
                            <Share2 size={14}/> Compartir
                        </button>
                        {/* Escalada y Lluvia no llevan problemas ni ficha */}
                        {!['CAIDA_ESCALADA', 'LLUVIA', 'LABORATORIO'].includes(sim?.key) && (<>
                        <button onClick={() => setPanelSimFisica(p => p === 'problemas' ? null : 'problemas')} title="Problemas de este tema que se resuelven con ecuaciones" style={{ background: '#0891b2', border: 'none', borderRadius: 10, padding: '8px 12px', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                            🧮 Problemas
                        </button>
                        <button onClick={() => setPanelSimFisica('ficha')} title="Ficha del simulador: explicación, captura de la animación, actividades, test y problemas" style={{ background: '#0f766e', border: 'none', borderRadius: 10, padding: '8px 12px', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                            🖨️ Ficha PDF
                        </button>
                        </>)}
                    </div>
                    {/* contenedor del simulador: la ficha PDF captura de aquí la animación */}
                    <div ref={simRaizRef}><Suspense fallback={<CargandoChunk />}>{Comp && <Comp />}</Suspense></div>
                    {panelSimFisica && (
                        <Suspense fallback={null}>
                            {panelSimFisica === 'problemas' && <ProblemasSimulador simKey={sim?.key} simNombre={sim?.label} onClose={() => setPanelSimFisica(null)} onFicha={() => setPanelSimFisica('ficha')} />}
                            {panelSimFisica === 'ficha' && <FichaSimulador simKey={sim?.key} simNombre={sim?.label} simUrl={simUrl.replace(/^https?:\/\//, '')} obtenerRaiz={() => simRaizRef.current} onClose={() => setPanelSimFisica(null)} />}
                        </Suspense>
                    )}
                    {shareModal && <ShareModal url={shareModal.url} titulo={shareModal.titulo} juegoId={shareModal.juegoId} onClose={() => setShareModal(null)} />}
                </div>
            );
        }

        return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, overflowY: 'auto', background: 'linear-gradient(135deg,#0f0f1a,#1a1a3e)', padding: '40px 20px' }}>
                <div style={{ maxWidth: 700, margin: '0 auto' }}>
                    <button onClick={volverAlInicio} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 10, padding: '8px 18px', color: 'white', cursor: 'pointer', fontWeight: 700, marginBottom: 30 }}>
                        ← Volver
                    </button>
                    <div style={{ textAlign: 'center', marginBottom: 36 }}>
                        <div style={{ fontSize: 64 }}>🔭</div>
                        <h1 style={{ color: 'white', fontSize: '2.2rem', margin: '8px 0 6px' }}>Física y Química</h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem' }}>Selecciona un simulador para empezar</p>
                    </div>
                    {/* Banco de problemas por temas: añadir (también desde una ficha con IA) y generar fichas PDF */}
                    <div onClick={() => setBancoFisica(true)}
                        style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 20px', marginBottom: 22, borderRadius: 16, cursor: 'pointer', background: 'linear-gradient(135deg, rgba(8,145,178,0.35), rgba(124,58,237,0.35))', border: '2px solid rgba(94,234,212,0.45)', transition: 'transform 0.2s' }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}>
                        <div style={{ fontSize: 44 }}>📚</div>
                        <div style={{ flex: 1, textAlign: 'left' }}>
                            <h3 style={{ color: '#5eead4', margin: '0 0 4px', fontSize: '1.15rem', fontWeight: 800 }}>Banco de problemas por temas</h3>
                            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.86rem', margin: 0 }}>Añade problemas a un tema o crea uno nuevo, importa los ejercicios de tus fichas con IA y genera PDF mezclando temas y tests.</p>
                        </div>
                    </div>
                    {/* PAU de Física y de Química (Aragón): exámenes reales por tipos, simulacro y PDF (/fisica/pau) */}
                    <div onClick={() => { setPauFisica(true); window.history.pushState({}, '', '/fisica/pau'); }}
                        style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 16, padding: '18px 20px', marginBottom: 22, borderRadius: 16, cursor: 'pointer', background: 'linear-gradient(135deg, rgba(37,99,235,0.35), rgba(194,65,12,0.35))', border: '2px solid rgba(147,197,253,0.45)', transition: 'transform 0.2s' }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}>
                        <div style={{ fontSize: 44 }}>🎓</div>
                        <div style={{ flex: 1, textAlign: 'left' }}>
                            <h3 style={{ color: '#93c5fd', margin: '0 0 4px', fontSize: '1.15rem', fontWeight: 800 }}>PAU Física y Química (Aragón)</h3>
                            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.86rem', margin: 0 }}>8 exámenes reales (2025 y 2026): cada ejercicio por tipo, con lo que hay que saber antes, el tiempo, la solución paso a paso, simulacro de 90 minutos y PDF.</p>
                        </div>
                        <button onClick={e => { e.stopPropagation(); setShareModal({ url: `${window.location.origin}/fisica/pau`, titulo: 'PAU Física y Química' }); }} title="Compartir"
                            style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: '#93c5fd', display: 'flex', alignItems: 'center' }}>
                            <Share2 size={14}/>
                        </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 20 }}>
                        {/* Uso de la calculadora con retos de Física y de Química (/fisica/calculadora) */}
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={e => { e.stopPropagation(); setShareModal({ url: `${window.location.origin}/fisica/calculadora`, titulo: 'Uso de la calculadora en Física y Química' }); }}
                                title={`${window.location.origin}/fisica/calculadora`}
                                style={{ position: 'absolute', top: 8, right: 8, zIndex: 2, background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 7, padding: '4px 7px', cursor: 'pointer', color: '#f87171', display: 'flex', alignItems: 'center' }}
                            >
                                <Share2 size={13}/>
                            </button>
                            <div
                                onClick={() => { setCalculadoraFisica({ bloque: null, item: null }); window.history.pushState({}, '', '/fisica/calculadora'); }}
                                style={{ background: 'rgba(255,255,255,0.07)', border: '2px solid #f8717155', borderRadius: 16, padding: '28px 16px', textAlign: 'center', cursor: 'pointer', transition: 'transform 0.2s, background 0.2s', height: '100%', boxSizing: 'border-box' }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.background = '#f8717122'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }}
                            >
                                <div style={{ fontSize: 44, marginBottom: 10 }}>🧮</div>
                                <h3 style={{ color: '#f87171', margin: '0 0 6px', fontSize: '1rem', fontWeight: 800 }}>Uso de la calculadora</h3>
                                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.8rem', margin: 0 }}>{t('Retos de física y química con la secuencia de teclas: energía, caída libre, moles, gases y pH')}</p>
                                <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.7rem', margin: '8px 0 0', fontFamily: 'monospace' }}>pikt.es/fisica/calculadora</p>
                            </div>
                        </div>
                        {/* Cambio de unidades: tarjeta cuadrada como la de los simuladores (/fisica/unidades) */}
                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={e => { e.stopPropagation(); setShareModal({ url: `${window.location.origin}/fisica/unidades`, titulo: 'Cambio de unidades' }); }}
                                title={`${window.location.origin}/fisica/unidades`}
                                style={{ position: 'absolute', top: 8, right: 8, zIndex: 2, background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 7, padding: '4px 7px', cursor: 'pointer', color: '#22d3ee', display: 'flex', alignItems: 'center' }}
                            >
                                <Share2 size={13}/>
                            </button>
                            <div
                                onClick={() => { setUnidadesFisica(true); window.history.pushState({}, '', '/fisica/unidades'); }}
                                style={{ background: 'rgba(255,255,255,0.07)', border: '2px solid #22d3ee55', borderRadius: 16, padding: '28px 16px', textAlign: 'center', cursor: 'pointer', transition: 'transform 0.2s, background 0.2s', height: '100%', boxSizing: 'border-box' }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.background = '#22d3ee22'; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }}
                            >
                                <div style={{ fontSize: 44, marginBottom: 10 }}>🔁</div>
                                <h3 style={{ color: '#22d3ee', margin: '0 0 6px', fontSize: '1rem', fontWeight: 800 }}>Cambio de unidades</h3>
                                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.8rem', margin: 0 }}>{t('Saltos y factores de conversión: velocidad, densidad, temperatura, radianes…')}</p>
                                <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.7rem', margin: '8px 0 0', fontFamily: 'monospace' }}>pikt.es/fisica/unidades</p>
                            </div>
                        </div>
                        {SIMS.map(sim => {
                            const simUrl = `${window.location.origin}/fisica/${sim.slug}`;
                            return (
                                <div key={sim.key} style={{ position: 'relative' }}>
                                    <button
                                        onClick={e => { e.stopPropagation(); setShareModal({ url: simUrl, titulo: sim.label }); }}
                                        title={simUrl}
                                        style={{ position: 'absolute', top: 8, right: 8, zIndex: 2, background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 7, padding: '4px 7px', cursor: 'pointer', color: sim.color, display: 'flex', alignItems: 'center' }}
                                    >
                                        <Share2 size={13}/>
                                    </button>
                                    <div
                                        onClick={() => abrirSim(sim)}
                                        style={{ background: 'rgba(255,255,255,0.07)', border: `2px solid ${sim.color}55`, borderRadius: 16, padding: '28px 16px', textAlign: 'center', cursor: 'pointer', transition: 'transform 0.2s, background 0.2s', height: '100%', boxSizing: 'border-box' }}
                                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.background = `${sim.color}22`; }}
                                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }}
                                    >
                                        <div style={{ fontSize: 44, marginBottom: 10 }}>{sim.emoji}</div>
                                        <h3 style={{ color: sim.color, margin: '0 0 6px', fontSize: '1rem', fontWeight: 800 }}>{sim.label}</h3>
                                        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.8rem', margin: 0 }}>{t(sim.desc)}</p>
                                        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.7rem', margin: '8px 0 0', fontFamily: 'monospace' }}>pikt.es/fisica/{sim.slug}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
                {shareModal && <ShareModal url={shareModal.url} titulo={shareModal.titulo} juegoId={shareModal.juegoId} onClose={() => setShareModal(null)} />}
            </div>
        );
    }

    if (omninteractivo) return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#F8FAFC', overflowY: 'auto' }}>
            <OmninteractiveApp onBack={() => setOmninteractivo(false)} />
        </div>
    );

    // 3. Single Player
    if (juegoActivo) {
        if (juegoActivo.tipoJuego === 'QUESTION_SENDER') {
            return (
                <QuestionSenderClient
                    usuario={usuario}
                    onBack={() => setJuegoActivo(null)}
                    codigoInicial={juegoActivo.codigoInicial}
                />
            );
        }

        if (juegoActivo.tipoJuego === 'ETIQUETAS') return <EtiquetaMe recurso={juegoActivo} onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'LINEA_TIEMPO') return <LineaTiempoGame recurso={juegoActivo} onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'LISTENING_RECURSO') return <Suspense fallback={null}><ListeningRecursoGame recurso={juegoActivo} usuario={usuario} onExit={() => setJuegoActivo(null)} /></Suspense>;

        if (juegoActivo.tipoJuego === 'FICHAS_MATERIA') return (
            <div style={{ minHeight: '100vh', background: '#eef2f7', padding: 15, boxSizing: 'border-box', fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>
                <Suspense fallback={<div style={{ textAlign: 'center', color: '#7b1fa2', fontWeight: 800, padding: 40 }}>Cargando fichas…</div>}>
                    <FichasMaterias materia={juegoActivo.materia} isMobile={typeof window !== 'undefined' && window.innerWidth <= 700}
                        fichaPublicaId={new URLSearchParams(window.location.search).get('ficha')}
                        onSalir={() => {
                            const mat = MATERIA_DE_FICHAS[juegoActivo.materia];
                            window.history.pushState({}, '', `/${MATERIA_ROUTE[mat] || ''}`);
                            if (mat) { setMateriaActiva(mat); setTabPrincipal('MATERIA'); }
                            setJuegoActivo(null);
                        }} />
                </Suspense>
            </div>
        );
        if (juegoActivo.tipoJuego === 'FICHAS_PASATIEMPOS') return (
            <div style={{ minHeight: '100vh', background: '#eef2f7', padding: 15, boxSizing: 'border-box', fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>
                <Suspense fallback={<div style={{ textAlign: 'center', color: '#6d28d9', fontWeight: 800, padding: 40 }}>Cargando fichas…</div>}>
                    <FichasPasatiempos isMobile={typeof window !== 'undefined' && window.innerWidth <= 700}
                        fichaPublicaId={new URLSearchParams(window.location.search).get('ficha')}
                        onSalir={() => { window.history.pushState({}, '', '/pdf'); setJuegoActivo(null); window.dispatchEvent(new PopStateEvent('popstate')); }} />
                </Suspense>
            </div>
        );
        if (juegoActivo.tipoJuego === 'FICHAS_MW') return (
            <div style={{ minHeight: '100vh', background: '#f3e5f5', padding: 15, boxSizing: 'border-box', fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>
                <Suspense fallback={<div style={{ textAlign: 'center', color: '#7b1fa2', fontWeight: 800, padding: 40 }}>Cargando fichas…</div>}>
                    <FichasMathWorld isMobile={typeof window !== 'undefined' && window.innerWidth <= 700}
                        fichaPublicaId={new URLSearchParams(window.location.search).get('ficha')}
                        onSalir={() => { const destino = juegoActivo.primaria ? '/primaria' : '/math_world'; window.history.pushState({}, '', destino); setJuegoActivo(null); }} />
                </Suspense>
            </div>
        );
        if (juegoActivo.tipoJuego === 'TRIGONOMETRIA') return <><Trigonometria usuario={usuario} onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="TRIGONOMETRIA" /><FichaFlotante tema="trigonometria" alAbrir="usar" arriba={120} /></>;
        if (juegoActivo.tipoJuego === 'PAU') return <><PAU onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="PAU" /></>;
        if (juegoActivo.tipoJuego === 'PAU_GRUPO') return <PAU key={juegoActivo.grupo} grupo={juegoActivo.grupo} asigInicial={juegoActivo.asig} onExit={() => { window.history.pushState({}, '', juegoActivo.desde || '/'); setJuegoActivo(null); window.dispatchEvent(new PopStateEvent('popstate')); }} />;
        if (juegoActivo.tipoJuego === 'DERIVADAS') return <><Derivadas usuario={usuario} onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="DERIVADAS" /><FichaFlotante tema="derivadas" alAbrir="usar" arriba={120} /></>;
        if (juegoActivo.tipoJuego === 'GEOMETRIX') return <><Geometrix usuario={usuario} onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="GEOMETRIX" /><FichaFlotante tema="geometria" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'CALCULO') return <><CalculoMental usuario={usuario} onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="CALCULO" /><FichaFlotante tema="calculo" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'DINERO') return <><CalculoDinero usuario={usuario} onExit={() => { const destino = juegoActivo.primaria ? '/primaria' : '/math_world'; window.history.pushState({}, '', destino); setJuegoActivo(null); }} /><BotonCalculadora app="DINERO" /><FichaFlotante tema="dinero" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'FRACCIONES') return <><Fracciones usuario={usuario} onExit={() => { const destino = juegoActivo.primaria ? '/primaria' : '/math_world'; window.history.pushState({}, '', destino); setJuegoActivo(null); }} /><BotonCalculadora app="FRACCIONES" /><FichaFlotante tema="fracciones" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'OCA') return <OcaMatematicaDirect onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'DOMINO') return <DominoMatematicoDirect onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'ECUACIONES') return <><Ecuaciones usuario={usuario} onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="ECUACIONES" /><FichaFlotante tema="ecuaciones" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'ECUACION_SISTEMAS') return <><EcuacionSistemas onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><FichaFlotante tema="sistemas" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'POTENCIAS_RAICES') return <><PotenciasRaices onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="POTENCIAS_RAICES" /><FichaFlotante tema="potencias" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'FUNCIONES') return <><Funciones onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="FUNCIONES" /><FichaFlotante tema="funciones" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'GEOMETRÍA_ANALÍTICA') return <><GeometriaAnalitica onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="GEOMETRÍA_ANALÍTICA" /><FichaFlotante tema="geoAnalitica" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'POLINOMIOS')  return <><AlgebraApp      usuario={usuario} onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="POLINOMIOS" /><FichaFlotante tema="polinomios" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'ESTADISTICA') return <><EstadisticaApp  usuario={usuario} onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><BotonCalculadora app="ESTADISTICA" /><FichaFlotante tema="estadistica" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'PROBABILIDAD') return <><SimuladorDados onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} /><FichaFlotante tema="probabilidad" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'PIZARRAS_VERTICALES') return <PizarrasVerticales usuario={usuario} onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'CALCULADORA') return <UsoCalculadora key={`${juegoActivo.bloque}-${juegoActivo.item}`} bloqueInicial={juegoActivo.bloque} itemInicial={juegoActivo.item} onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'MATES_OAOA') return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f0faf9', overflow: 'hidden' }}>
                <MetodoOAOA onExit={() => { window.history.pushState({}, '', '/primaria'); setJuegoActivo(null); }} />
            </div>
        );
        if (juegoActivo.tipoJuego === 'PATIO_JUEGOS') return <PatioJuegos materiaInicial={juegoActivo.materia || null} onExit={() => { window.history.pushState({}, '', juegoActivo.desde || '/primaria'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'FERIA_MATES') return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#fff8f0', overflowY: 'auto' }}>
                <button onClick={() => { window.history.pushState({}, '', juegoActivo.primaria ? '/primaria' : '/math_world'); setJuegoActivo(null); }} style={{ position: 'fixed', top: 14, left: 14, zIndex: 10000, background: '#e67e22', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>← Volver</button>
                <JuegoFeriaOAOA primaria={!!juegoActivo.primaria} />
            </div>
        );
        if (juegoActivo.tipoJuego === 'BINGO') return (
            <Suspense fallback={<CargandoChunk />}><BingoCantor modoInicial={juegoActivo.modo || null} primaria={!!juegoActivo.primaria} onExit={() => { window.history.pushState({}, '', juegoActivo.desde || '/math_world'); setJuegoActivo(null); }} /></Suspense>
        );
        if (juegoActivo.tipoJuego === 'MENSEKI') return (
            <Suspense fallback={<CargandoChunk />}><MensekiGame nivelInicial="primaria" onExit={() => { window.history.pushState({}, '', '/primaria'); setJuegoActivo(null); }} /></Suspense>
        );
        if (juegoActivo.tipoJuego === 'DIVISIBILIDAD') return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#F3E5F5', overflowY: 'auto' }}>
                <button onClick={() => { window.history.pushState({}, '', '/primaria'); setJuegoActivo(null); }} style={{ position: 'fixed', top: 14, left: 14, zIndex: 10000, background: '#7B1FA2', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>← Volver</button>
                <JuegoDivisibilidad />
                <FichaFlotante tema="divisibilidad" alAbrir="usar" />
            </div>
        );
        if (juegoActivo.tipoJuego === 'GEO_PERIMETRO_AREA') return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#ecf0f1', overflowY: 'auto' }}>
                <button onClick={() => { window.history.pushState({}, '', '/primaria/geometria'); setSubzonaMath('GEOMETRIA'); setJuegoActivo(null); }} style={{ position: 'fixed', top: 14, right: 14, zIndex: 10000, background: '#2E7D32', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>← Volver</button>
                <PerimetroArea />
                <FichaFlotante tema="geometria" alAbrir="usar" arriba={12} />
            </div>
        );
        if (juegoActivo.tipoJuego === 'GEO_UNIDADES') return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f8fafc', overflowY: 'auto' }}>
                <Suspense fallback={<CargandoChunk />}><CambioUnidades contexto="primaria" onExit={() => { window.history.pushState({}, '', '/primaria/geometria'); setSubzonaMath('GEOMETRIA'); setJuegoActivo(null); }} /></Suspense>
            </div>
        );
        if (juegoActivo.tipoJuego === 'GEO_VISOR_POLIEDROS') return (
            <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#EDE7F6', overflowY: 'auto' }}>
                <button onClick={() => { window.history.pushState({}, '', '/primaria/geometria'); setSubzonaMath('GEOMETRIA'); setJuegoActivo(null); }} style={{ position: 'fixed', top: 14, right: 14, zIndex: 10000, background: '#5E35B1', color: 'white', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>← Volver</button>
                <Visor3dPoliedrosEuler />
            </div>
        );
        if (juegoActivo.tipoJuego === 'DUELO_PIRATAS') return (
            <DueloPiratas onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} />
        );
        if (juegoActivo.tipoJuego === 'DUELO_PIRATAS_RECURSO') return (
            <DueloPiratasRecurso recursoInicial={juegoActivo.recurso || null} onExit={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />
        );

if (juegoActivo.tipoJuego === 'ROBOTICA_BLOQUES') {
            // Enlace compartido → directo al editor de bloques; si no, al hub.
            if (juegoActivo.sharedProject) return <BlocklyEditor usuario={usuario} onLoginRequest={onLoginRequest} sharedProject={juegoActivo.sharedProject} onExit={() => setJuegoActivo(null)} />;
            return <ProgramacionRobotica usuario={usuario} onLoginRequest={onLoginRequest} onExit={() => setJuegoActivo(null)} />;
        }
        if (juegoActivo.tipoJuego === 'LENGUA_SIGNOS') return <LenguaSignos onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'SINTAXIS')    return <LenguaApp     usuario={usuario} onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'LISTENING')   return <Listening     usuario={usuario} onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'STORYCUBES')  return <StoryCubes    usuario={usuario} onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'PUZZLE_IMAGENES') return <PuzzleImagenes onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'FUTBOLQUIZZ') return <FutbolQuizz   onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'ARKADE')      return <ArkadeHub onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'RETOS')        return <RetosApp usuario={usuario}      onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'SOLAR_SYSTEM') return <SolarSystemViewer recursoConfig={juegoActivo.tourConfig || null} onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'IRREGULAR_VERBS') return (
            <div style={{ position:'fixed', inset:0, zIndex:9999, background:'#0f0f1a', overflowY:'auto' }}>
                <button onClick={() => setJuegoActivo(null)} style={{ position:'fixed', top:14, left:14, zIndex:10000, background:'rgba(255,255,255,0.1)', color:'white', border:'none', borderRadius:8, padding:'8px 16px', cursor:'pointer', fontWeight:700, fontSize:'0.9rem' }}>← Volver</button>
                <IrregularVerbsTest initialConfig={juegoActivo.verbInitialConfig || null} />
            </div>
        );
        if (juegoActivo.tipoJuego === 'KARTINGED') return <KartingTrack alTerminar={() => setJuegoActivo(null)} />;
        if (juegoActivo.tipoJuego === 'RACING3D') return <RacingGame3D usuario={usuario} alTerminar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'ARCO') return <ArcoGame3D alTerminar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'PIKT_MATCH') return <Suspense fallback={null}><PiktMatch alTerminar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} /></Suspense>;
        if (juegoActivo.tipoJuego === 'EXPLORACION_ESPACIAL') return <ExploracionEspacial alTerminar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'ESQUI') return <EsquiGame3D alTerminar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'AVIONES') return <AvionesGame3D alTerminar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'MANSION_PITAGORICA') return <MansionPitagoricaGame alTerminar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'ENIGMIC') return <EnigmicLogic usuario={usuario} onExit={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'INVASORES') return <ConAvisoEncaje recurso={juegoActivo.recurso || null} juego="INVASORES" onCancelar={() => setJuegoActivo(null)}>{(rc) => <InvasoresArcade recurso={rc} onExit={() => { window.history.pushState({}, '', juegoActivo.desdeMath ? '/math_world' : '/'); setJuegoActivo(null); }} />}</ConAvisoEncaje>;
        if (juegoActivo.tipoJuego === 'CONDUCCION') return <SimuladorConduccion onExit={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'OVNI') return <OvniAbduccion onExit={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'VANILA') return <VaniLa onExit={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'LAB_MICROBIT') return <LabMicrobit onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'MATES_MANDOS') return <QuizMandos soloMates onExit={() => { window.history.pushState({}, '', '/math_world'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'SIXSEVEN') return <><SixSeven usuario={usuario} onExit={() => { window.history.pushState({}, '', juegoActivo.desdeMath ? '/math_world' : '/'); setJuegoActivo(null); }} /><FichaFlotante tema="calculo" alAbrir="usar" /></>;
        if (juegoActivo.tipoJuego === 'BUNKER') return <><ConAvisoEncaje recurso={juegoActivo.recurso || null} juego="BUNKER" onCancelar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }}>{(rc) => <BunkerDisparo usuario={usuario} recurso={rc} autoStart={!!rc} onExit={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo.recurso} /></>;
        if (juegoActivo.tipoJuego === 'MONEYBOARD') return <><ConAvisoEncaje recurso={juegoActivo.recurso || null} juego="MONEYBOARD" onCancelar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }}>{(rc) => <MoneyBoard usuario={usuario} recurso={rc} autoStart={!!rc} onExit={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo.recurso} /></>;
        if (juegoActivo.tipoJuego === 'ESCAPE_HALLOWEEN') return <EscapeHalloween usuario={usuario} onExit={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />;
        if (juegoActivo.tipoJuego === 'CALAMAR') return <><ConAvisoEncaje recurso={juegoActivo.recurso || null} juego="CALAMAR" onCancelar={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }}>{(rc) => <JuegoCalamar usuario={usuario} recurso={rc} autoStart={!!rc} onExit={() => { window.history.pushState({}, '', '/'); setJuegoActivo(null); }} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo.recurso} /></>;
        if (juegoActivo.tipoJuego === 'TRIVIAL') {
            const salirTrivial = () => {
                window.history.pushState({}, '', window.location.pathname);
                setJuegoActivo(null);
            };
            if (juegoActivo.usarBuscador) {
                return <GamePlayer recurso={{ tipoJuego: 'TRIVIAL', ...juegoActivo }} usuario={usuario} alTerminar={salirTrivial} />;
            }
            return <TrivialGame
                onExit={salirTrivial}
                onBuscar={() => setJuegoActivo(prev => ({ ...prev, usarBuscador: true }))}
            />;
        }
        if (juegoActivo.modoEspecial === 'PIKATRON') return <><ConAvisoEncaje recurso={juegoActivo} juego="PIKATRON" onCancelar={() => setJuegoActivo(null)}>{(rc) => <PikatronRun recurso={rc} onExit={() => setJuegoActivo(null)} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo} /></>;
        if (juegoActivo.modoEspecial === 'PLATAFORMAS') return <><ConAvisoEncaje recurso={juegoActivo} juego="PLATAFORMAS" onCancelar={() => setJuegoActivo(null)}>{(rc) => <Plataformas onExit={() => setJuegoActivo(null)} recursoInicial={rc} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo} /></>;
        if (juegoActivo.tipoJuego === 'RULETA') return <><ConAvisoEncaje recurso={juegoActivo} juego="RULETA" onCancelar={() => setJuegoActivo(null)}>{(rc) => <RuletaGame recurso={rc} usuario={usuario} alTerminar={() => setJuegoActivo(null)} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo} /></>;

        if (juegoActivo.tipoJuego === 'MATHLE') return <MathWordleGame usuario={usuario} onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.modoEspecial === 'WORDLE' || (juegoActivo.tipoJuego === 'WORDLE' && !juegoActivo.modoEspecial)) return <><TextWordleGame recursoInicial={juegoActivo.juegoLibre ? undefined : juegoActivo} usuario={usuario} onExit={() => setJuegoActivo(null)} /><FichaFlotante recurso={juegoActivo.juegoLibre ? null : juegoActivo} /></>;
        if (juegoActivo.modoEspecial === 'SOPA' || (juegoActivo.tipoJuego === 'SOPA' && !juegoActivo.modoEspecial)) return <><SopaDeLetrasGame recurso={juegoActivo.juegoLibre ? undefined : juegoActivo} usuario={usuario} onExit={() => setJuegoActivo(null)} /><FichaFlotante recurso={juegoActivo.juegoLibre ? null : juegoActivo} /></>;
        if (juegoActivo.modoEspecial === 'AHORCADO' || juegoActivo.tipoJuego === 'AHORCADO') return <><Ahorcado recurso={juegoActivo.juegoLibre ? undefined : juegoActivo} usuario={usuario} onExit={() => setJuegoActivo(null)} /><FichaFlotante recurso={juegoActivo.juegoLibre ? null : juegoActivo} /></>;
        if (juegoActivo.modoEspecial === 'PILIVE_MANDOS') return <Suspense fallback={null}><QuizMandos recursoInicial={juegoActivo} onExit={() => setJuegoActivo(null)} /></Suspense>;
        if (juegoActivo.modoEspecial === 'PILIVE_TARJETAS') return <Suspense fallback={null}><QuizTarjetas recurso={juegoActivo} onExit={() => setJuegoActivo(null)} /></Suspense>;
        if (juegoActivo.modoEspecial === 'PILIVE_SOLO') return <><ConAvisoEncaje recurso={juegoActivo} juego="PILIVE_SOLO" onCancelar={() => setJuegoActivo(null)}>{(rc) => <PiLiveSolo recurso={rc} usuario={usuario} alTerminar={() => setJuegoActivo(null)} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo} /></>;

        return <><GamePlayer recurso={juegoActivo} usuario={usuario} alTerminar={() => setJuegoActivo(null)} /><FichaFlotante recurso={juegoActivo} /></>;
    }

    // --- PANTALLA EXCLUSIVA MATH WORLD ---
    // Acceso destacado al centro de fichas imprimibles (Math World y Primaria)
    const bannerFichas = (primaria) => (
        <div onClick={() => { window.history.pushState({}, '', primaria ? '/primaria/fichas' : '/fichas'); setJuegoActivo({ tipoJuego: 'FICHAS_MW', primaria }); }}
            style={{ position: 'relative', maxWidth: primaria ? '860px' : '900px', margin: '0 auto 28px', display: 'flex', alignItems: 'center', gap: 18, padding: '18px 22px', borderRadius: 20, cursor: 'pointer', background: 'linear-gradient(135deg, #7b1fa2, #c0392b)', color: 'white', boxShadow: '0 10px 26px rgba(123,31,162,0.35)', flexWrap: 'wrap', transition: 'transform 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}>
            <div style={{ fontSize: 46 }}>📚</div>
            <div style={{ flex: 1, minWidth: 220, textAlign: 'left' }}>
                <div style={{ fontWeight: 900, fontSize: '1.35rem' }}>Fichas para imprimir y corregir en la pizarra</div>
                <div style={{ opacity: 0.92, fontSize: '0.95rem', marginTop: 4 }}>Colecciones listas por curso y tema, o crea la tuya con ejercicios de todas las herramientas. Reparte el PDF y dirige la clase desde el monitor.</div>
            </div>
            <div style={{ background: 'white', color: '#7b1fa2', fontWeight: 900, borderRadius: 24, padding: '10px 18px' }}>Abrir ›</div>
            {GAME_INFO.FICHAS_MW && (
                <button onClick={e => { e.stopPropagation(); setShareModal({ url: `${window.location.origin}/fichas`, titulo: 'Fichas de Math World', juegoId: 'FICHAS_MW' }); }}
                    title="Compartir" style={{ position: 'absolute', top: 10, right: 12, background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: 32, height: 32, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Share2 size={16} />
                </button>
            )}
        </div>
    );

    // Botón ℹ de las tarjetas de Primaria / Geometría (la tarjeta debe tener position: relative)
    const btnInfoMath = (id, name, color, emoji) => GAME_INFO[id] ? (<><NuevoBadge id={id} />
        <button
            onClick={e => { e.stopPropagation(); setInfoModal({ info: GAME_INFO[id], name, color, emoji }); }}
            title="Información"
            style={{ position:'absolute', top:8, left:8, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 7px', cursor:'pointer', color, fontWeight:700, fontSize:'0.78rem', lineHeight:1 }}
        >ℹ</button></>
    ) : <NuevoBadge id={id} />;
    const infoModalMath = infoModal && <InfoModal info={infoModal.info} name={infoModal.name} color={infoModal.color} emoji={infoModal.emoji} img={infoModal.img} onClose={() => setInfoModal(null)} />;

    if (zonaActiva === 'MATH') {
        // Subvista: Primaria
        if (subzonaMath === 'PRIMARIA') {
            return (
                <div style={{ width: '100%', marginTop: '20px' }}>
                    {shareModal && <ShareModal url={shareModal.url} titulo={shareModal.titulo} juegoId={shareModal.juegoId} onClose={() => setShareModal(null)} />}
                    {infoModalMath}
                    <button onClick={() => { setSubzonaMath(null); window.history.pushState({}, '', '/math_world'); }} style={{ background: 'rgba(15,23,42,0.55)', border: '1px solid rgba(255,255,255,0.35)', borderRadius: 20, padding: '8px 16px', cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', fontWeight: 'bold' }}>
                        <Home size={20} /> Volver a Math World
                    </button>
                    <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                        <div style={{ fontSize: '70px', marginBottom: '10px' }}>🏫</div>
                        <h1 style={{ color: '#009688', fontSize: '3rem', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Primaria</h1>
                        <p style={{ color: '#94a3b8', fontSize: '1.2rem', marginTop: '10px' }}>Juegos de cálculo y lengua para primaria</p>
                    </div>
                    {bannerFichas(true)}
                    {/* Patio de Juegos: juegos de Primaria por curso y materia */}
                    <div
                        onClick={() => { window.history.pushState({}, '', '/primaria/patio'); setJuegoActivo({ tipoJuego: 'PATIO_JUEGOS', materia: 'mates' }); }}
                        style={{ position: 'relative', maxWidth: '860px', margin: '0 auto 25px', background: 'linear-gradient(180deg,#7dd3fc 0%,#bae6fd 70%,#4ade80 70%,#22c55e 100%)', borderRadius: '24px', padding: '22px 20px', cursor: 'pointer', boxShadow: '0 8px 0 #15803d, 0 14px 24px rgba(0,0,0,0.15)', border: '4px solid #2b1d4e', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        {btnInfoMath('PATIO_JUEGOS', 'Patio de Juegos', '#8e5cff', '🛝')}
                        <button onClick={e => { e.stopPropagation(); setShareModal({ url: `${window.location.origin}/primaria/patio`, titulo: 'Patio de Juegos', juegoId: 'PATIO_JUEGOS' }); }}
                            title="Compartir" style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(255,255,255,0.85)', border: 'none', borderRadius: 6, padding: '3px 5px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#8e5cff', height: 22 }}>
                            <Share2 size={13} />
                        </button>
                        <div style={{ fontSize: '64px' }}>🛝</div>
                        <div style={{ flex: '1 1 280px', textAlign: 'left' }}>
                            <h3 style={{ margin: '0 0 6px 0', color: '#ffd60a', fontSize: '2rem', fontWeight: 900, WebkitTextStroke: '1.5px #2b1d4e', textShadow: '0 3px 0 #2b1d4e' }}>Patio de Juegos</h3>
                            <p style={{ margin: 0, color: '#2b1d4e', fontSize: '1rem', fontWeight: 700 }}>Mates, lengua, ciencias naturales y geografía e historia de 1º a 6º: Mi camino, Carrera en la pizarra, Toda la clase y fichas en PDF.</p>
                        </div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button onClick={e => { e.stopPropagation(); window.history.pushState({}, '', '/primaria/patio'); setJuegoActivo({ tipoJuego: 'PATIO_JUEGOS', materia: 'mates' }); }} style={{ background: '#3a86ff', color: 'white', border: '3px solid #2b1d4e', borderRadius: 14, padding: '10px 16px', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 0 #2b1d4e' }}>🔢 Mates</button>
                            <button onClick={e => { e.stopPropagation(); window.history.pushState({}, '', '/primaria/patio/lengua'); setJuegoActivo({ tipoJuego: 'PATIO_JUEGOS', materia: 'lengua' }); }} style={{ background: '#e11d48', color: 'white', border: '3px solid #2b1d4e', borderRadius: 14, padding: '10px 16px', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 0 #2b1d4e' }}>📖 Lengua</button>
                            <button onClick={e => { e.stopPropagation(); window.history.pushState({}, '', '/patio/naturales'); setJuegoActivo({ tipoJuego: 'PATIO_JUEGOS', materia: 'naturales', desde: '/primaria' }); }} style={{ background: '#16a34a', color: 'white', border: '3px solid #2b1d4e', borderRadius: 14, padding: '10px 16px', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 0 #2b1d4e' }}>🌿 Naturales</button>
                            <button onClick={e => { e.stopPropagation(); window.history.pushState({}, '', '/patio/sociales'); setJuegoActivo({ tipoJuego: 'PATIO_JUEGOS', materia: 'sociales', desde: '/primaria' }); }} style={{ background: '#ff9f1c', color: 'white', border: '3px solid #2b1d4e', borderRadius: 14, padding: '10px 16px', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 0 #2b1d4e' }}>🌍 Geo e Historia</button>
                        </div>
                        {piBadge('PATIO_JUEGOS', 'Patio de Juegos')}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '25px', maxWidth: '860px', margin: '0 auto', paddingBottom: '40px' }}>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/oaoa'); setJuegoActivo({ tipoJuego: 'MATES_OAOA' }); }}
                            style={{ position: 'relative', background: '#E0F2F1', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #009688' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('MATES_OAOA', 'Método OAOA', '#009688', '🧮')}
                            {btnCompartirPrimaria('MATES_OAOA', '/primaria/oaoa', 'Método OAOA', '#009688')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🧮</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#009688', fontSize: '1.4rem' }}>Método OAOA</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Bloques de decenas y unidades, monstruo comenúmeros, regletas y restas, geoplano y caminos flexibles.</p>
                            {piBadge('MATES_OAOA', 'Mates OAOA')}
                        </div>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/feria'); setJuegoActivo({ tipoJuego: 'FERIA_MATES', primaria: true }); }}
                            style={{ position: 'relative', background: '#FFF3E0', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #e67e22' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('FERIA_MATES', 'Feria del Cálculo', '#e67e22', '🎡')}
                            {btnCompartirPrimaria('FERIA_MATES', '/primaria/feria', 'Feria del Cálculo', '#e67e22')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🎡</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#e67e22', fontSize: '1.4rem' }}>Feria del Cálculo</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>¡Supera operaciones al estilo OAOA antes de que se acabe el tiempo!</p>
                        </div>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/dinero'); setJuegoActivo({ tipoJuego: 'DINERO', primaria: true }); }}
                            style={{ position: 'relative', background: '#E0F2F1', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #16a085' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('DINERO', 'Dinero', '#16a085', '💶')}
                            {btnCompartirPrimaria('DINERO', '/primaria/dinero', 'Dinero', '#16a085')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>💶</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#16a085', fontSize: '1.4rem' }}>Dinero</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Paga con billetes y monedas, la vuelta, la lista de la compra, IVA y rebajas.</p>
                            {piBadge('DINERO', 'Dinero')}
                        </div>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/fracciones'); setJuegoActivo({ tipoJuego: 'FRACCIONES', primaria: true }); }}
                            style={{ position: 'relative', background: '#F3E5F5', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #7b1fa2' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('FRACCIONES', 'Fracciones', '#7b1fa2', '🍰')}
                            {btnCompartirPrimaria('FRACCIONES', '/primaria/fracciones', 'Fracciones', '#7b1fa2')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🍰</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#7b1fa2', fontSize: '1.4rem' }}>Fracciones</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Laboratorio visual con rectángulos, ejercicios y tirón de cuerda por equipos.</p>
                            {piBadge('FRACCIONES', 'Fracciones')}
                        </div>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/divisibilidad'); setJuegoActivo({ tipoJuego: 'DIVISIBILIDAD' }); }}
                            style={{ position: 'relative', background: '#F3E5F5', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #7B1FA2' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('DIVISIBILIDAD', 'Divisibilidad', '#7B1FA2', '🔢')}
                            {btnCompartirPrimaria('DIVISIBILIDAD', '/primaria/divisibilidad', 'Divisibilidad', '#7B1FA2')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🔢</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#7B1FA2', fontSize: '1.4rem' }}>Divisibilidad</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Primos, múltiplos, divisores y la criba de Eratóstenes.</p>
                        </div>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/bingo'); setJuegoActivo({ tipoJuego: 'BINGO', desde: '/primaria', primaria: true }); }}
                            style={{ position: 'relative', background: '#FFE4E6', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #e11d48' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('BINGO', 'Bingo', '#e11d48', '🎱')}
                            {btnCompartirPrimaria('BINGO', '/primaria/bingo', 'Bingo', '#e11d48')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🎱</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#e11d48', fontSize: '1.4rem' }}>Bingo</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Cantor automático con voz: clásico, sumas, restas, multiplicaciones y divisiones. Cartones para imprimir.</p>
                            {piBadge('BINGO', 'Bingo')}
                        </div>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/menseki'); setJuegoActivo({ tipoJuego: 'MENSEKI' }); }}
                            style={{ position: 'relative', background: '#F0FDFA', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #0d9488' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('MENSEKI', 'Menseki · Laberintos de áreas', '#0d9488', '📐')}
                            {btnCompartirPrimaria('MENSEKI', '/primaria/menseki', 'Menseki · Laberintos de áreas', '#0d9488')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>📐</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#0d9488', fontSize: '1.4rem' }}>Menseki</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Laberintos de áreas: halla el área o el lado que falta. 30 retos con pista y lápiz para la pizarra.</p>
                            {piBadge('MENSEKI', 'Menseki')}
                        </div>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/geometria'); setSubzonaMath('GEOMETRIA'); setJuegoActivo(null); }}
                            style={{ position: 'relative', background: '#E3F2FD', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #1976D2' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('GEOMETRIA_PRIMARIA', 'Geometría', '#1976D2', '📐')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>📐</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#1976D2', fontSize: '1.4rem' }}>Geometría</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Perímetros y áreas, y el visor 3D de poliedros con la fórmula de Euler.</p>
                        </div>
                    </div>
                </div>
            );
        }

        if (subzonaMath === 'GEOMETRIA') {
            return (
                <div style={{ width: '100%', marginTop: '20px' }}>
                    {shareModal && <ShareModal url={shareModal.url} titulo={shareModal.titulo} juegoId={shareModal.juegoId} onClose={() => setShareModal(null)} />}
                    {infoModalMath}
                    <button onClick={() => { setSubzonaMath('PRIMARIA'); window.history.pushState({}, '', '/primaria'); }} style={{ background: 'rgba(15,23,42,0.55)', border: '1px solid rgba(255,255,255,0.35)', borderRadius: 20, padding: '8px 16px', cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', fontWeight: 'bold' }}>
                        <Home size={20} /> Volver a Primaria
                    </button>
                    <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                        <div style={{ fontSize: '70px', marginBottom: '10px' }}>📐</div>
                        <h1 style={{ color: '#1976D2', fontSize: '3rem', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Geometría</h1>
                        <p style={{ color: '#94a3b8', fontSize: '1.2rem', marginTop: '10px' }}>Explora el plano y el espacio</p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '25px', maxWidth: '700px', margin: '0 auto', paddingBottom: '40px' }}>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/geometria/perimetro-area'); setJuegoActivo({ tipoJuego: 'GEO_PERIMETRO_AREA' }); }}
                            style={{ position: 'relative', background: '#E8F5E9', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #2E7D32' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('GEO_PERIMETRO_AREA', 'Perímetros y Áreas', '#2E7D32', '🟩')}
                            {btnCompartirPrimaria('GEO_PERIMETRO_AREA', '/primaria/geometria/perimetro-area', 'Perímetros y Áreas', '#2E7D32')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🟩</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#2E7D32', fontSize: '1.4rem' }}>Perímetros y Áreas</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Construye figuras en la cuadrícula y descubre perímetro y área con retos.</p>
                        </div>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/geometria/poliedros'); setJuegoActivo({ tipoJuego: 'GEO_VISOR_POLIEDROS' }); }}
                            style={{ position: 'relative', background: '#EDE7F6', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #5E35B1' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('GEO_VISOR_POLIEDROS', 'Poliedros 3D · Euler', '#5E35B1', '🔷')}
                            {btnCompartirPrimaria('GEO_VISOR_POLIEDROS', '/primaria/geometria/poliedros', 'Poliedros 3D', '#5E35B1')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🔷</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#5E35B1', fontSize: '1.4rem' }}>Poliedros 3D · Euler</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Gira poliedros en 3D y comprueba la fórmula de Euler: V − A + C = 2.</p>
                        </div>
                        <div
                            onClick={() => { window.history.pushState({}, '', '/primaria/geometria/unidades'); setJuegoActivo({ tipoJuego: 'GEO_UNIDADES' }); }}
                            style={{ position: 'relative', background: '#ECFEFF', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #0891b2' }}
                            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {btnInfoMath('GEO_UNIDADES', 'Cambio de unidades', '#0891b2', '🔁')}
                            {btnCompartirPrimaria('GEO_UNIDADES', '/primaria/geometria/unidades', 'Cambio de unidades', '#0891b2')}
                            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🔁</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#0891b2', fontSize: '1.4rem' }}>Cambio de unidades</h3>
                            <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>La escalera de las medidas: longitud, masa, capacidad, superficie y tiempo contando saltos. Problemas, juegos y fichas.</p>
                        </div>
                    </div>
                </div>
            );
        }

        // Orden de las tarjetas: primero los temas (de primaria a probabilidad);
        // abajo, juegos y laboratorios. Lo que no esté en las listas va al final de abajo.
        const ORDEN_TEMAS_MATH = ['CALCULO', 'FRACCIONES', 'POTENCIAS_RAICES', 'POLINOMIOS', 'ECUACIONES', 'ECUACION_SISTEMAS', 'GEOMETRIX', 'TRIGONOMETRIA', 'GEOMETRÍA_ANALÍTICA', 'FUNCIONES', 'DERIVADAS', 'ESTADISTICA', 'PROBABILIDAD', 'PAU'];
        const ORDEN_JUEGOS_MATH = ['SIXSEVEN', 'BINGO', 'INVASORES'];
        const ORDEN_LAB_MATH = ['CALCULADORA', 'PIZARRAS_VERTICALES', 'MATES_MANDOS', 'LAB_MICROBIT', 'DINERO'];
        const appsMath = APPS.filter(app => app.isMath || app.alsoMath);
        const appsEnOrden = ids => ids.map(id => appsMath.find(a => a.id === id)).filter(Boolean);
        const yaOrdenadas = [...ORDEN_TEMAS_MATH, ...ORDEN_JUEGOS_MATH, ...ORDEN_LAB_MATH];
        const temasMath = appsEnOrden(ORDEN_TEMAS_MATH);
        const juegosMath = appsEnOrden(ORDEN_JUEGOS_MATH);
        const labMath = [...appsEnOrden(ORDEN_LAB_MATH), ...appsMath.filter(a => !yaOrdenadas.includes(a.id))];
        const renderAppMath = (app) => {
                        if (app.id === 'CALCULO') return (
                            <div key={app.id} style={{ position: 'relative',
                                background: '#E0F2F1', borderRadius: '20px', padding: '22px 18px',
                                boxShadow: '0 8px 20px rgba(0,0,0,0.1)', border: `3px solid ${app.color}`,
                                display: 'flex', flexDirection: 'column', gap: 10,
                            }}>
                                <button
                                    onClick={() => setShareModal({ url: `${window.location.origin}/calculo`, titulo: 'Cálculo Mental', juegoId: 'CALCULO' })}
                                    title="Compartir"
                                    style={{ position:'absolute', top:8, right:8, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 5px', cursor:'pointer', display:'flex', alignItems:'center', color: app.color }}
                                ><Share2 size={13}/></button>
                                <NuevoBadge id={app.id} />{GAME_INFO[app.id] && (
                                    <button
                                        onClick={() => setInfoModal({ info: GAME_INFO[app.id], name: app.name, color: app.color, emoji: '🧠' })}
                                        title="Información"
                                        style={{ position:'absolute', top:8, left:8, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 7px', cursor:'pointer', color: app.color, fontWeight:700, fontSize:'0.78rem', lineHeight:1 }}
                                    >ℹ</button>
                                )}
                                <div style={{ textAlign: 'center', marginBottom: 4 }}>
                                    <div style={{ fontSize: '44px', marginBottom: '8px' }}>🧠</div>
                                    <h3 style={{ margin: '0 0 6px 0', color: app.color, fontSize: '1.3rem' }}>Cálculo</h3>
                                    <p style={{ margin: 0, color: '#666', fontSize: '0.88rem' }}>{t(app.desc)}</p>
                                </div>
                                <button
                                    onClick={() => abrirJuego('CALCULO')}
                                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                    style={{ border: 'none', borderRadius: 12, padding: '11px 0', cursor: 'pointer', fontWeight: 800, fontSize: '0.95rem', background: app.color, color: 'white', transition: 'transform 0.15s', boxShadow: `0 4px 12px ${app.color}55` }}>
                                    🧠 Cálculo Mental
                                </button>
                                <button
                                    onClick={() => { window.history.pushState({}, '', '/feria'); setJuegoActivo({ tipoJuego: 'FERIA_MATES' }); }}
                                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                    style={{ border: 'none', borderRadius: 12, padding: '11px 0', cursor: 'pointer', fontWeight: 800, fontSize: '0.95rem', background: '#e67e22', color: 'white', transition: 'transform 0.15s', boxShadow: '0 4px 12px rgba(230,126,34,0.45)' }}>
                                    🎡 Feria del Cálculo
                                </button>
                                <button
                                    onClick={() => { window.history.pushState({}, '', '/bingo'); setJuegoActivo({ tipoJuego: 'BINGO', desde: '/math_world' }); }}
                                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                    style={{ border: 'none', borderRadius: 12, padding: '11px 0', cursor: 'pointer', fontWeight: 800, fontSize: '0.95rem', background: '#7c3aed', color: 'white', transition: 'transform 0.15s', boxShadow: '0 4px 12px rgba(124,58,237,0.45)' }}>
                                    🎱 Bingo de operaciones
                                </button>
                                {piBadge('CALCULO', 'Cálculo Mental')}
                            </div>
                        );
                        return (
                            <div
                                key={app.id}
                                onClick={() => {
                                    if (app.comingSoon) alert(`¡${app.name} está en desarrollo y llegará muy pronto! 🚀`);
                                    else abrirJuego(app.id);
                                }}
                                style={{
                                    position: 'relative',
                                    background: app.comingSoon ? '#f8f9fa' : '#E0F2F1',
                                    borderRadius: '20px', padding: '30px 20px', textAlign: 'center',
                                    cursor: app.comingSoon ? 'not-allowed' : 'pointer',
                                    boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s',
                                    opacity: app.comingSoon ? 0.7 : 1, border: `3px solid ${app.comingSoon ? '#ddd' : app.color}`
                                }}
                            >
                                {app.shareable && !app.comingSoon && (
                                    <button
                                        onClick={e => {
                                            e.stopPropagation();
                                            const ruta = herramientaPorId(app.id)?.ruta;
                                            const url = app.shareUrl || (ruta ? `${window.location.origin}${ruta}` : `${window.location.origin}/?juego=${app.id.toLowerCase()}`);
                                            setShareModal({ url, titulo: app.name, juegoId: app.id });
                                        }}
                                        title="Compartir"
                                        style={{ position:'absolute', top:8, right:8, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 5px', cursor:'pointer', display:'flex', alignItems:'center', color: app.color }}
                                    ><Share2 size={13}/></button>
                                )}
                                <NuevoBadge id={app.id} />{GAME_INFO[app.id] && (
                                    <button
                                        onClick={e => { e.stopPropagation(); setInfoModal({ info: GAME_INFO[app.id], name: app.name, color: app.color, emoji: app.emoji, img: app.img }); }}
                                        title="Información"
                                        style={{ position:'absolute', top:8, left:8, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 7px', cursor:'pointer', color: app.color, fontWeight:700, fontSize:'0.78rem', lineHeight:1 }}
                                    >ℹ</button>
                                )}
                                <div style={{ fontSize: '50px', marginBottom: '15px', filter: app.comingSoon ? 'grayscale(100%)' : 'none' }}>
                                    {app.img ? <img src={app.img} alt={app.name} style={{ width: 64, height: 64, objectFit: 'contain', display: 'block', margin: '0 auto' }} /> : app.emoji}
                                </div>
                                <h3 style={{ margin: '0 0 10px 0', color: app.comingSoon ? '#7f8c8d' : app.color, fontSize: '1.4rem' }}>{app.name}</h3>
                                <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>{t(app.desc)}</p>
                                {app.comingSoon && <span style={{ display: 'inline-block', marginTop: '15px', background: '#e0e0e0', color: '#555', padding: '5px 12px', borderRadius: '15px', fontSize: '0.8rem', fontWeight: 'bold' }}>Próximamente</span>}
                                {piBadge(app.id, app.name)}
                            </div>
                        );
        };

        return (
            <div style={{ width: '100%', marginTop: '20px' }}>
                {/* Botón Volver Modificado */}
                <button onClick={() => {
                    setZonaActiva('MAIN');
                    setSubzonaMath(null);
                    window.history.pushState({}, '', '/');
                    window.dispatchEvent(new Event('popstate'));
                }} style={{ background: 'rgba(15,23,42,0.55)', border: '1px solid rgba(255,255,255,0.35)', borderRadius: 20, padding: '8px 16px', cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', fontWeight: 'bold' }}>
                    <Home size={20} /> Volver al Menú Principal
                </button>

                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <div style={{ fontSize: '70px', marginBottom: '10px' }}>🌍</div>
                    <h1 style={{ color: '#009688', fontSize: '3rem', margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>Math World</h1>
                    <p style={{ color: '#94a3b8', fontSize: '1.2rem', marginTop: '10px' }}>Tu ecosistema de herramientas matemáticas</p>
                </div>
                {bannerFichas(false)}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '25px', maxWidth: '900px', margin: '0 auto', paddingBottom: '40px' }}>
                    {/* Tarjeta Primaria */}
                    <div
                        onClick={() => { setSubzonaMath('PRIMARIA'); window.history.pushState({}, '', '/primaria'); }}
                        style={{ position: 'relative', background: '#E8F5E9', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', transition: 'transform 0.2s', border: '3px solid #4CAF50' }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <button
                            onClick={e => { e.stopPropagation(); setInfoModal({ info: GAME_INFO.PRIMARIA_MW, name: 'Primaria', color: '#4CAF50', emoji: '🏫' }); }}
                            title="Información"
                            style={{ position:'absolute', top:8, left:8, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 7px', cursor:'pointer', color:'#4CAF50', fontWeight:700, fontSize:'0.78rem', lineHeight:1 }}
                        >ℹ</button>
                        <div style={{ fontSize: '50px', marginBottom: '15px' }}>🏫</div>
                        <h3 style={{ margin: '0 0 10px 0', color: '#4CAF50', fontSize: '1.4rem' }}>Primaria</h3>
                        <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>Juegos de cálculo: Método OAOA y Feria del Cálculo.</p>
                    </div>

                    {temasMath.map(renderAppMath)}
                </div>

                <h2 style={{ textAlign: 'center', color: '#009688', fontSize: '1.8rem', margin: '10px 0 25px' }}>🎮 Juegos y laboratorios</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '25px', maxWidth: '900px', margin: '0 auto', paddingBottom: '40px' }}>
                    {juegosMath.map(renderAppMath)}

                    {/* ── Duelo de Piratas ── */}
                    <div
                        onClick={() => { window.history.pushState({}, '', '/duelo-piratas'); setJuegoActivo({ tipoJuego: 'DUELO_PIRATAS' }); }}
                        style={{
                            position: 'relative',
                            background: 'linear-gradient(135deg,#0a1628 0%,#1a3a5c 100%)',
                            borderRadius: '20px', padding: '28px 18px', textAlign: 'center',
                            cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            border: '3px solid #f9c74f66',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 14px 32px rgba(0,0,0,0.35)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.25)'; }}
                    >
                        <button
                            onClick={e => { e.stopPropagation(); setInfoModal({ info: GAME_INFO.DUELO_PIRATAS, name: 'Duelo de Piratas', color: '#1a3a5c', emoji: '🏴‍☠️' }); }}
                            title="Información"
                            style={{ position:'absolute', top:8, left:8, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 7px', cursor:'pointer', color:'#1a3a5c', fontWeight:700, fontSize:'0.78rem', lineHeight:1 }}
                        >ℹ</button>
                        <div style={{ fontSize: '48px', marginBottom: '12px' }}>🏴‍☠️</div>
                        <h3 style={{ margin: '0 0 8px', color: '#f9c74f', fontSize: '1.35rem', fontFamily: 'Georgia,serif' }}>Duelo de Piratas</h3>
                        <p style={{ margin: 0, color: '#94d2bd', fontSize: '0.88rem' }}>
                            Dispara cañonazos respondiendo operaciones. ¡Sincroniza el ángulo y acaba con el barco enemigo!
                        </p>
                        <span style={{ display: 'inline-block', marginTop: '14px', background: 'rgba(249,199,79,0.15)', color: '#f9c74f', padding: '4px 14px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700, border: '1px solid #f9c74f55' }}>
                            ⚓ 2 Jugadores · Local
                        </span>
                    </div>

                    {labMath.map(renderAppMath)}
                </div>
                {shareModal && <ShareModal url={shareModal.url} titulo={shareModal.titulo} juegoId={shareModal.juegoId} onClose={() => setShareModal(null)} />}
                {infoModal && <InfoModal info={infoModal.info} name={infoModal.name} color={infoModal.color} emoji={infoModal.emoji} img={infoModal.img} onClose={() => setInfoModal(null)} />}
            </div>
        );
    }


    // Vista perfil
    if (showPerfil && usuario) return (
        <UserProfile usuario={usuario} onClose={() => setShowPerfil(false)} showSupport={false} />
    );

    // Vista récords
    if (usuario && vistaAlumno === 'RECORDS') {
        const fmtFecha = (f) => f?.toDate ? f.toDate().toLocaleDateString('es-ES') : (f ? new Date(f).toLocaleDateString('es-ES') : '—');
        const medalFor = (r) => {
            if (r._rank === 1 || r.rank === 1) return '🥇';
            if (r._rank === 2 || r.rank === 2) return '🥈';
            if (r._rank === 3 || r.rank === 3) return '🥉';
            return null;
        };
        return (
            <div style={{ width:'100%', padding:'20px', maxWidth:700, margin:'0 auto' }}>
                {showPerfil && <UserProfile usuario={usuario} onClose={() => setShowPerfil(false)} showSupport={false} />}
                <button onClick={() => setVistaAlumno('MAIN')} style={{ background:'none', border:'none', cursor:'pointer', color:'#2c3e50', fontWeight:'bold', marginBottom:16, display:'flex', alignItems:'center', gap:6 }}>
                    ← Volver
                </button>
                <h2 style={{ color:'#2c3e50', marginBottom:20 }}>📊 Mis Récords</h2>
                {loadingRecords ? (
                    <div style={{ textAlign:'center', padding:40, color:'#7f8c8d' }}>Cargando...</div>
                ) : records.length === 0 ? (
                    <div style={{ textAlign:'center', padding:40, color:'#7f8c8d' }}>No tienes récords todavía. ¡Juega para aparecer aquí!</div>
                ) : (
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                        {records.map((r, i) => {
                            const medal = medalFor(r);
                            const pts = r.aciertos ?? r.puntuacion ?? '—';
                            return (
                                <div key={r.id || i} style={{ display:'flex', alignItems:'center', gap:12, background:'white', borderRadius:12, padding:'12px 16px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' }}>
                                    <div style={{ fontSize:'1.5rem', minWidth:32, textAlign:'center' }}>{medal || '🎮'}</div>
                                    <div style={{ flex:1, minWidth:0 }}>
                                        <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.95rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                                            {r.recursoTitulo || r.titulo || 'Juego'}
                                        </div>
                                        <div style={{ fontSize:'0.78rem', color:'#7f8c8d' }}>{r.tipoJuego || r.juego || '—'} · {fmtFecha(r.fecha)}</div>
                                    </div>
                                    <div style={{ fontWeight:800, color:'#2c3e50', fontSize:'1.1rem' }}>{pts}</div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div style={{ width: '100%', marginTop: '20px' }}>
            <RestaurarRutaAlumno rutaRef={rutaAlumnoRef} />

            {/* MODAL ELEGIR MODO BURBUJAS/PIKATRON */}
            {recursoParaElegir && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 5000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <div style={{ background: 'white', padding: '30px', borderRadius: '20px', textAlign: 'center', maxWidth: '400px', width: '90%' }}>
                        <h2 style={{ color: '#2c3e50', margin: '0 0 20px 0' }}>🚀 ¡Elige tu aventura!</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {(recursoParaElegir.tipoJuego === 'CAZABURBUJAS' || recursoParaElegir.tipoJuego === 'PIKATRON') ? (
                                <>
                                    <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'CAZABURBUJAS' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#E91E63', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🔵 Cazaburbujas Clásico</button>
                                    <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'PIKATRON' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#2196F3', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>⚡ Pikatron Run (Runner)</button>
                                    <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'PLATAFORMAS' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#8e44ad', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🕹️ Plataformas</button>
                                </>
                            ) : (
                                    <>
                                        {/* OPCIONES DE WORDLE Y SOPA */}
                                        <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'WORDLE' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🟩 Wordle Clásico</button>
                                        <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'SOPA' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#FF9800', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🔍 Sopa de Letras</button>
                                        <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'AHORCADO' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#6d28d9', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🪢 Ahorcado</button>
                                    </>
                                )}
                            <button onClick={() => setRecursoParaElegir(null)} style={{ marginTop: '10px', background: 'transparent', border: 'none', color: '#999', cursor: 'pointer' }}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL ELEGIR MODO PILIVE: PRESENTAR vs JUGAR SOLO */}
            {eligiendoModoPiLive && (
                <ModalEligeModoPiLive
                    recurso={eligiendoModoPiLive}
                    onPresentar={() => { const r = eligiendoModoPiLive; setEligiendoModoPiLive(null); lanzarComoGestor(r); }}
                    onJugarSolo={() => { setConfigSoloPiLive(recursoConOperaciones(eligiendoModoPiLive)); setEligiendoModoPiLive(null); }}
                    onTarjetas={() => { const r = recursoConOperaciones(eligiendoModoPiLive); setEligiendoModoPiLive(null); setJuegoActivo({ ...r, modoEspecial: 'PILIVE_TARJETAS' }); }}
                    onMandos={() => { const r = recursoConOperaciones(eligiendoModoPiLive); setEligiendoModoPiLive(null); setJuegoActivo({ ...r, modoEspecial: 'PILIVE_MANDOS' }); }}
                    onClose={() => setEligiendoModoPiLive(null)}
                />
            )}

            {/* MODAL CONFIGURAR PARTIDA INDIVIDUAL PILIVE */}
            {configSoloPiLive && (
                <ModalConfigSoloPiLive
                    recurso={configSoloPiLive}
                    onStart={(pool, hojaNombreSeleccionada) => {
                        setJuegoActivo({ ...configSoloPiLive, preguntas: pool, hojas: undefined, hojaNombreSeleccionada, modoEspecial: 'PILIVE_SOLO' });
                        setConfigSoloPiLive(null);
                    }}
                    onClose={() => setConfigSoloPiLive(null)}
                />
            )}

            {shareModal && <ShareModal url={shareModal.url} titulo={shareModal.titulo} juegoId={shareModal.juegoId} onClose={() => setShareModal(null)} />}
            {infoModal && <InfoModal info={infoModal.info} name={infoModal.name} color={infoModal.color} emoji={infoModal.emoji} img={infoModal.img} onClose={() => setInfoModal(null)} />}

            {/* MIS REGISTROS — historial local de partidas en el dispositivo */}
            {/* Siempre visible: desde aquí también se crea el avatar del dispositivo. */}
            <button onClick={() => { setRegistrosTipo(null); setMostrarRegistros(true); }} style={{
                display:'flex', alignItems:'center', gap:8, margin:'0 0 16px', padding: miAvatar ? '5px 16px 5px 6px' : '9px 16px',
                background:'rgba(255,255,255,0.15)', backdropFilter:'blur(8px)',
                border:'1px solid rgba(255,255,255,0.25)', borderRadius:14, color:'white',
                fontWeight:700, fontSize:'0.88rem', cursor:'pointer'
            }}>
                {miAvatar
                    ? <AvatarSVG config={miAvatar} size={30} style={{ borderRadius:'50%', border:'2px solid rgba(255,255,255,0.7)' }} />
                    : '📋'} {t('Mis registros')}
                {totalRegistros > 0 && <span style={{ background:'#f1c40f', color:'#1e272e', borderRadius:20, padding:'1px 9px', fontSize:'0.78rem', fontWeight:800 }}>{totalRegistros}</span>}
            </button>
            {mostrarRegistros && (
                <MisRegistros tipoInicial={registrosTipo} onClose={() => { setMostrarRegistros(false); setRegistrosTipo(null); refrescarRegistros(); }} />
            )}
            {showPerfil && usuario && <UserProfile usuario={usuario} onClose={() => setShowPerfil(false)} showSupport={false} />}
            {liveJoinCode && !liveModeAlumno && (
                <UnirseLiveQRModal
                    codigo={liveJoinCode}
                    usuario={usuario}
                    onClose={() => { setLiveJoinCode(''); try { window.history.replaceState({}, '', '/'); } catch (e) {} }}
                    onEntrar={(code, nombre, data) => {
                        setJoinLiveCode(code);
                        setJoinLiveName(nombre);
                        setJoinLiveHostId(data?.hostId || null);
                        setJoinLiveTipoJuego(data?.tipoJuego || '');
                        setIsMathLiveAlumno(data?.config?.isMathLive === true || data?.tipoJuego === 'MATHLIVE');
                        setLiveModeAlumno(true);
                        setLiveJoinCode('');
                    }}
                />
            )}
            {pictoTabuModal && <PictoTabuModal
                usuario={usuario}
                initialCode={pictoTabuInitCode}
                onClose={() => { setPictoTabuModal(false); setPictoTabuInitCode(''); }}
                onEnterRoom={(code, name, hostId) => {
                    setJoinLiveCode(code);
                    setJoinLiveName(name);
                    setJoinLiveHostId(hostId || null);
                    setJoinLiveTipoJuego('EAE');
                    setLiveModeAlumno(true);
                    setPictoTabuModal(false);
                    setPictoTabuInitCode('');
                }}
            />}

            {/* BARRA DE USUARIO LOGUEADO */}
            {usuario && (
                <div style={{ display:'flex', alignItems:'center', gap:10, background:'rgba(255,255,255,0.15)', backdropFilter:'blur(8px)', borderRadius:14, padding:'8px 16px', marginBottom:16, flexWrap:'wrap', position:'relative', zIndex: showNotifs ? 9000 : 50 }}>
                    {usuario.photoURL && <img src={usuario.photoURL} alt="avatar" style={{ width:34, height:34, borderRadius:'50%', border:'2px solid rgba(255,255,255,0.6)' }} />}
                    <span style={{ color:'white', fontWeight:700, fontSize:'0.9rem', flex:1 }}>{usuario.displayName}</span>

                    {/* Campana de notificaciones */}
                    <div style={{ position:'relative' }}>
                        <button onClick={() => setShowNotifs(v => !v)}
                            style={{ background:'rgba(255,255,255,0.2)', border:'1px solid rgba(255,255,255,0.35)', color:'white', borderRadius:10, padding:'6px 14px', cursor:'pointer', fontWeight:600, fontSize:'0.82rem', display:'flex', alignItems:'center', gap:5, position:'relative' }}>
                            🔔
                            {notifs.length > 0 && (
                                <span style={{ position:'absolute', top:-6, right:-6, background:'#ef4444', color:'white', borderRadius:'50%', width:18, height:18, fontSize:'0.65rem', fontWeight:900, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid rgba(255,255,255,0.3)' }}>
                                    {notifs.length}
                                </span>
                            )}
                        </button>
                        {/* Panel de notificaciones */}
                        {showNotifs && (
                            <div style={{ position:'absolute', top:'calc(100% + 8px)', right:0, background:'white', borderRadius:14, boxShadow:'0 8px 32px rgba(0,0,0,0.18)', width:320, zIndex:9000, overflow:'hidden', border:'1px solid #e2e8f0' }}>
                                <div style={{ padding:'12px 16px', borderBottom:'1px solid #f1f5f9', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                                    <span style={{ fontWeight:800, color:'#1e293b', fontSize:'0.9rem' }}>🔔 {t('Notificaciones')}</span>
                                    <div style={{ display:'flex', gap:6 }}>
                                        {notifs.length > 0 && (
                                            <button onClick={marcarTodasLeidas} style={{ background:'none', border:'none', cursor:'pointer', color:'#6c63ff', fontWeight:700, fontSize:'0.75rem' }}>{t('Marcar todas leídas')}</button>
                                        )}
                                        <button onClick={() => setShowNotifs(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'#94a3b8', fontSize:'1rem', lineHeight:1 }}>✕</button>
                                    </div>
                                </div>
                                {notifs.length === 0 ? (
                                    <div style={{ padding:'24px 16px', textAlign:'center', color:'#94a3b8', fontSize:'0.85rem' }}>Sin notificaciones nuevas</div>
                                ) : (
                                    <div style={{ maxHeight:320, overflowY:'auto' }}>
                                        {notifs.map(n => (
                                            <div key={n.id} style={{ padding:'12px 16px', borderBottom:'1px solid #f8fafc', display:'flex', gap:10, alignItems:'flex-start' }}>
                                                <span style={{ fontSize:'1.4rem', lineHeight:1, flexShrink:0 }}>
                                                    {n.tipo === 'miniapp_aprobada' ? '✅' : '❌'}
                                                </span>
                                                <div style={{ flex:1 }}>
                                                    <p style={{ margin:'0 0 2px', fontWeight:700, fontSize:'0.83rem', color:'#1e293b' }}>
                                                        {n.tipo === 'miniapp_aprobada' ? 'Tu app ha sido aprobada' : 'Tu app ha sido rechazada'}
                                                    </p>
                                                    <p style={{ margin:'0 0 4px', fontSize:'0.78rem', color:'#475569' }}>
                                                        «{n.titulo}»
                                                    </p>
                                                    {n.motivo && (
                                                        <p style={{ margin:'0 0 4px', fontSize:'0.75rem', color:'#ef4444', background:'#fef2f2', padding:'3px 8px', borderRadius:6 }}>
                                                            Motivo: {n.motivo}
                                                        </p>
                                                    )}
                                                    <button onClick={() => marcarLeida(n.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'#6c63ff', fontWeight:700, fontSize:'0.72rem', padding:0 }}>
                                                        Marcar como leída
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    <button onClick={() => setVistaAlumno('RECORDS')}
                        style={{ background:'rgba(255,255,255,0.2)', border:'1px solid rgba(255,255,255,0.35)', color:'white', borderRadius:10, padding:'6px 14px', cursor:'pointer', fontWeight:600, fontSize:'0.82rem', display:'flex', alignItems:'center', gap:5 }}>
                        📊 Mis Récords
                    </button>
                    <button onClick={() => setShowPerfil(true)}
                        style={{ background:'rgba(255,255,255,0.2)', border:'1px solid rgba(255,255,255,0.35)', color:'white', borderRadius:10, padding:'6px 14px', cursor:'pointer', fontWeight:600, fontSize:'0.82rem', display:'flex', alignItems:'center', gap:5 }}>
                        👤 Mi Perfil
                    </button>
                </div>
            )}

            {/* ── TABS PRINCIPALES + BOTÓN LUPA ── */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, gap: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: esMovilVista ? '1 1 100%' : '0 1 auto' }}>
                    <button
                        onClick={() => setTabPrincipal('TODAS')}
                        style={{ padding: '10px 18px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.92rem', transition: 'all 0.2s',
                            flex: esMovilVista ? '1 1 0' : '0 0 auto',
                            background: tabPrincipal === 'TODAS' ? '#f1c40f' : 'rgba(255,255,255,0.2)',
                            color: tabPrincipal === 'TODAS' ? '#333' : 'white',
                            boxShadow: tabPrincipal === 'TODAS' ? '0 2px 10px rgba(241,196,15,0.5)' : 'none' }}
                    >🎮 {t('Todas')}</button>
                    <button
                        onClick={() => { setTabPrincipal('MATERIA'); cargarRecursosPorMateria(materiaActiva); if (MATERIA_ROUTE[materiaActiva]) window.history.pushState({}, '', `/${MATERIA_ROUTE[materiaActiva]}`); }}
                        style={{ padding: '10px 18px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.92rem', transition: 'all 0.2s',
                            flex: esMovilVista ? '1 1 0' : '0 0 auto',
                            background: tabPrincipal === 'MATERIA' ? '#f1c40f' : 'rgba(255,255,255,0.2)',
                            color: tabPrincipal === 'MATERIA' ? '#333' : 'white',
                            boxShadow: tabPrincipal === 'MATERIA' ? '0 2px 10px rgba(241,196,15,0.5)' : 'none' }}
                    >📚 {t('Por Materia')}</button>
                    <button
                        onClick={() => window.location.assign('/temas')}
                        style={{ position: 'relative', padding: '10px 18px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.92rem',
                            flex: esMovilVista ? '1 1 0' : '0 0 auto', background: 'rgba(255,255,255,0.2)', color: 'white' }}
                    ><NuevoBadge id="TEMAS" style={{ top: -13, fontSize: '0.62rem', padding: '3px 7px' }} />🎯 {t('Por temas')}</button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: esMovilVista ? '1 1 100%' : '0 0 auto' }}>
                    <div style={{ flex: esMovilVista ? '1 1 0' : '0 0 auto', minWidth: 0 }}>
                        <LanguageSelector compacto fill={esMovilVista} />
                    </div>
                    <FullscreenBtn style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.35)', borderRadius: 12, padding: '10px 12px', flex: '0 0 auto' }} />
                    <button
                        data-buscador-global="1"
                        onClick={() => setBuscadorGlobal(true)}
                        title="Buscar juegos, herramientas, fichas PDF, temas o recursos (Ctrl+K)"
                        style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.35)', color: 'white', borderRadius: 12, padding: '10px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontWeight: 700, fontSize: '0.9rem', flex: esMovilVista ? '0 0 auto' : '0 0 auto', whiteSpace: 'nowrap' }}
                    >
                        <Search size={18} /> {t('Buscar')}
                    </button>
                </div>
            </div>

            {/* ── SELECTOR DUELO DE PIRATAS ── */}
            {dueloPiratasSelector && (
                <div onClick={() => setDueloPiratasSelector(false)} style={{ position:'fixed', inset:0, zIndex:9999, background:'rgba(0,0,0,0.78)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
                    <div onClick={e => e.stopPropagation()} style={{ background:'linear-gradient(180deg,#07111f 0%,#0e2a44 100%)', borderRadius:20, padding:28, width:'100%', maxWidth:420, boxShadow:'0 20px 60px rgba(0,0,0,0.6)', border:'2px solid rgba(249,199,79,0.3)' }}>
                        <div style={{ textAlign:'center', marginBottom:24 }}>
                            <div style={{ fontSize:'2.2rem', marginBottom:6 }}>🏴‍☠️</div>
                            <h3 style={{ margin:0, color:'#f9c74f', fontFamily:'Georgia,serif', fontSize:'1.6rem' }}>Duelo de Piratas</h3>
                            <p style={{ color:'#94d2bd', margin:'6px 0 0', fontSize:'0.87rem' }}>Elige el tipo de partida</p>
                        </div>
                        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                            <button
                                onClick={() => { setDueloPiratasSelector(false); window.history.pushState({}, '', '?juego=duelo_piratas'); setJuegoActivo({ tipoJuego:'DUELO_PIRATAS' }); }}
                                style={{ background:'linear-gradient(135deg,#1a4a7a,#0a1628)', border:'2px solid rgba(249,199,79,0.45)', borderRadius:14, padding:'20px 24px', cursor:'pointer', textAlign:'left', color:'white', width:'100%' }}>
                                <div style={{ fontSize:'1.5rem', marginBottom:6 }}>🧮</div>
                                <div style={{ fontWeight:800, fontSize:'1.05rem', color:'#f9c74f', marginBottom:4 }}>Matemáticas</div>
                                <div style={{ fontSize:'0.82rem', color:'#94d2bd' }}>Conteo, sumas, restas, multiplicaciones, divisiones y raíces</div>
                            </button>
                            <button
                                onClick={() => { setDueloPiratasSelector(false); setResultados([]); setDueloBuscarRecurso(true); }}
                                style={{ background:'linear-gradient(135deg,#1a4a2a,#0a2814)', border:'2px solid rgba(100,220,120,0.35)', borderRadius:14, padding:'20px 24px', cursor:'pointer', textAlign:'left', color:'white', width:'100%' }}>
                                <div style={{ fontSize:'1.5rem', marginBottom:6 }}>📚</div>
                                <div style={{ fontWeight:800, fontSize:'1.05rem', color:'#80e89a', marginBottom:4 }}>Con un recurso</div>
                                <div style={{ fontSize:'0.82rem', color:'#94d2bd' }}>Busca por materia, tema, ciclo o pega el código de acceso</div>
                            </button>
                        </div>
                        <button onClick={() => setDueloPiratasSelector(false)} style={{ display:'block', margin:'20px auto 0', background:'transparent', border:'1px solid rgba(255,255,255,0.2)', color:'#888', borderRadius:8, padding:'8px 24px', cursor:'pointer', fontSize:'0.9rem' }}>Cancelar</button>
                    </div>
                </div>
            )}

            {/* ── BUSCAR RECURSO PARA DUELO DE PIRATAS ── */}
            {dueloBuscarRecurso && (
                <div onClick={() => setDueloBuscarRecurso(false)} style={{ position:'fixed', inset:0, zIndex:9999, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
                    <div onClick={e => e.stopPropagation()} style={{ background:'white', borderRadius:20, padding:28, width:'100%', maxWidth:620, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.5)' }}>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                            <h3 style={{ margin:0, color:'#0a1628', display:'flex', alignItems:'center', gap:8 }}>🏴‍☠️ Elige un recurso para el Duelo</h3>
                            <button onClick={() => setDueloBuscarRecurso(false)} style={{ background:'#f1f5f9', border:'none', borderRadius:8, padding:'6px 10px', cursor:'pointer', fontWeight:700 }}>✕</button>
                        </div>
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(150px, 1fr))', gap:10, marginBottom:10 }}>
                            <select style={styles.input} value={filtros.tipoJuego} onChange={e => setFiltros({ ...filtros, tipoJuego: e.target.value })}>
                                <option value="">📂 Todos los tipos</option>
                                <option value="PASAPALABRA">Pasapalabra</option>
                                <option value="CAZABURBUJAS">Burbujas</option>
                                <option value="APAREJADOS">Aparejados</option>
                                <option value="RULETA">Ruleta</option>
                                <option value="SOPA">Sopa de Letras</option>
                                <option value="WORDLE">WordLe</option>
                            </select>
                            <select style={styles.input} value={filtros.ciclo} onChange={e => setFiltros({ ...filtros, ciclo: e.target.value })}>
                                <option value="">🎓 Cualquier ciclo</option>
                                <option value="Infantil">Infantil</option>
                                <option value="Primaria">Primaria</option>
                                <option value="Secundaria">Secundaria</option>
                                <option value="Bachillerato">Bachillerato</option>
                                <option value="FP">FP</option>
                            </select>
                            <input style={styles.input} placeholder="Tema (Ej: Historia...)" value={filtros.tema} onChange={e => setFiltros({ ...filtros, tema: e.target.value })} />
                        </div>
                        <div style={{ display:'flex', gap:8, marginBottom:16 }}>
                            <input placeholder="Código de acceso o de una ficha" value={codigo} onChange={e => setCodigo(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && buscar()} style={{ ...styles.input, flex:1, letterSpacing:2, fontWeight:700 }} maxLength={7} />
                            <button onClick={buscar} disabled={buscando} style={{ background:'#0a1628', color:'white', border:'none', borderRadius:10, padding:'10px 18px', cursor:'pointer', fontWeight:700, whiteSpace:'nowrap' }}>
                                {buscando ? '⏳' : '🔍 Buscar'}
                            </button>
                        </div>
                        {resultados.length > 0 && (
                            <div>
                                <p style={{ color:'#555', fontSize:'0.85rem', marginBottom:10 }}>{resultados.length} resultado{resultados.length !== 1 ? 's' : ''} — elige uno para el duelo:</p>
                                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))', gap:12, maxHeight:340, overflowY:'auto', paddingRight:4 }}>
                                    {resultados.map(r => (
                                        <ResourceCard key={r.id} r={r} onClick={() => { setDueloBuscarRecurso(false); setJuegoActivo({ tipoJuego:'DUELO_PIRATAS_RECURSO', recurso: r }); }} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── 🔍 BUSCADOR GLOBAL (juegos, herramientas, PDF, temas, recursos, códigos) ── */}
            {buscadorGlobal && (
                <Suspense fallback={null}>
                    <BuscadorGlobal
                        entradas={entradasBuscador()}
                        onCerrar={() => setBuscadorGlobal(false)}
                        cargarRecursos={cargarRecursosBuscador}
                        filtroTexto={(t) => crearFiltroRecursos({ tema: t })}
                        onAbrirRecurso={procesarClickTarjeta}
                        onCodigo={(c) => buscar({ codigo: c })}
                        onAbrirPdf={abrirItemPdf}
                        onBusquedaAvanzada={(t) => { setModoBusqueda('FILTROS'); setFiltros(f => ({ ...f, tema: t })); setBuscadorVisible(true); }}
                    />
                </Suspense>
            )}

            {/* ── MODAL BUSCADOR (búsqueda avanzada de recursos) ── */}
            {buscadorVisible && (
                <div onClick={() => setBuscadorVisible(false)} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                    <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 20, padding: 28, width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3 style={{ margin: 0, color: '#333', display: 'flex', alignItems: 'center', gap: 8 }}><Search size={20} /> Encuentra un Recurso</h3>
                            <button onClick={() => setBuscadorVisible(false)} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontWeight: 700 }}>✕</button>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px' }}>
                            <button onClick={() => setModoBusqueda('FILTROS')} style={{ padding: '10px 20px', borderRadius: '20px', border: 'none', background: modoBusqueda === 'FILTROS' ? '#f1c40f' : '#eee', fontWeight: 'bold', cursor: 'pointer' }}><Filter size={16} /> Filtros</button>
                            <button onClick={() => setModoBusqueda('CODIGO')} style={{ padding: '10px 20px', borderRadius: '20px', border: 'none', background: modoBusqueda === 'CODIGO' ? '#f1c40f' : '#eee', fontWeight: 'bold', cursor: 'pointer' }}><Key size={16} /> Código</button>
                        </div>
                        {modoBusqueda === 'CODIGO' ? (
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '15px' }}>Si tienes un código de 6 números es una sesión en vivo. Si tiene 4 o 5 letras, es un juego. Si empieza por F y tiene 7, es el de una ficha en papel.</p>
                                <input placeholder="Ej: A1B2C o 123456" value={codigo} onChange={e => setCodigo(e.target.value)} style={{ padding: '15px', fontSize: '1.5rem', textAlign: 'center', borderRadius: '10px', border: '2px solid #ddd', width: '100%', textTransform: 'uppercase', letterSpacing: '3px', boxSizing: 'border-box' }} maxLength={7} />
                            </div>
                        ) : (
                            <div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
                                    <select style={styles.input} value={filtros.tipoJuego} onChange={e => setFiltros({ ...filtros, tipoJuego: e.target.value })}>
                                        <option value="">📂 Todos los Juegos</option>
                                        <option value="PASAPALABRA">Pasapalabra</option>
                                        <option value="CAZABURBUJAS">Burbujas/Pikatron</option>
                                        <option value="APAREJADOS">Aparejados</option>
                                        <option value="RULETA">La Ruleta</option>
                                        <option value="SOPA">Sopa de Letras</option>
                                        <option value="WORDLE">WordLe</option>
                                        <option value="THINKHOOT">📡 Live (En Vivo)</option>
                                    </select>
                                    <select style={styles.input} value={filtros.ciclo} onChange={e => setFiltros({ ...filtros, ciclo: e.target.value })}>
                                        <option value="">🎓 Cualquier Ciclo</option>
                                        <option value="Infantil">Infantil</option>
                                        <option value="Primaria">Primaria</option>
                                        <option value="Secundaria">Secundaria</option>
                                        <option value="Bachillerato">Bachillerato</option>
                                        <option value="FP">FP</option>
                                        <option value="Otros">Otros</option>
                                    </select>
                                    <input style={styles.input} placeholder="Tema (Ej: Mates...)" value={filtros.tema} onChange={e => setFiltros({ ...filtros, tema: e.target.value })} />
                                    <select style={styles.input} value={filtros.orden || 'recientes'} onChange={e => setFiltros({ ...filtros, orden: e.target.value })} title="Ordenar los resultados">
                                        {Object.entries(ORDENES).map(([k, o]) => <option key={k} value={k}>{o.texto}</option>)}
                                    </select>
                                </div>
                                <div style={{ textAlign: 'right', marginTop: '10px' }}>
                                    <button onClick={() => setMostrarMasFiltros(!mostrarMasFiltros)} style={{ background: 'none', border: 'none', color: '#2196F3', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5px', width: '100%' }}>
                                        {mostrarMasFiltros ? <ChevronUp size={16} /> : <ChevronDown size={16} />} {mostrarMasFiltros ? 'Menos filtros' : 'Más filtros (País, Autor...)'}
                                    </button>
                                </div>
                                {mostrarMasFiltros && (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginTop: '10px', padding: '15px', background: '#f5f5f5', borderRadius: '10px' }}>
                                        <input style={styles.input} placeholder="País" value={filtros.pais} onChange={e => setFiltros({ ...filtros, pais: e.target.value })} />
                                        <input style={styles.input} placeholder="Región/Provincia" value={filtros.region} onChange={e => setFiltros({ ...filtros, region: e.target.value })} />
                                        <input style={styles.input} placeholder="Localidad" value={filtros.poblacion} onChange={e => setFiltros({ ...filtros, poblacion: e.target.value })} />
                                        <input style={styles.input} placeholder="Nombre del Profesor" value={filtros.autor} onChange={e => setFiltros({ ...filtros, autor: e.target.value })} />
                                    </div>
                                )}
                            </div>
                        )}
                        <button onClick={buscar} disabled={buscando} style={{ background: '#2196F3', color: 'white', padding: '12px', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', width: '100%', marginTop: '15px', fontSize: '1.1rem' }}>
                            {buscando ? 'Buscando...' : 'Buscar'}
                        </button>
                        {resultados.length > 0 && (
                            <div style={{ marginTop: '25px', borderTop: '2px dashed #eee', paddingTop: '20px' }}>
                                <h4 style={{ color: '#666', marginBottom: '15px' }}>Resultados ({resultados.length}):</h4>
                                <div style={{ maxHeight: '340px', overflowY: 'auto', paddingRight: '8px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                                        {resultados.map(r => (
                                            <ResourceCard key={r.id} r={r} onClick={() => { procesarClickTarjeta(r); setBuscadorVisible(false); }} />
                                        ))}
                                    </div>
                                    {hayMas && (
                                        <div style={{ textAlign: 'center', marginTop: 12 }}>
                                            <button onClick={verMas} disabled={cargandoMas} style={{ background: 'white', color: '#2196F3', border: '2px solid #2196F3', padding: '9px 22px', borderRadius: 10, fontWeight: 'bold', cursor: 'pointer' }}>
                                                {cargandoMas ? 'Cargando…' : '⬇️ Ver más'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── VISTA POR MATERIA ── */}
            {tabPrincipal === 'MATERIA' && (() => {
                const materia = MATERIAS_CONFIG.find(m => m.id === materiaActiva) || MATERIAS_CONFIG[0];
                const specificApps = materia.specificIds.map(id => getToolData(id)).filter(Boolean);
                const universalApps = APPS.filter(a =>
                    !GESTION_IDS.includes(a.id) &&
                    !materia.specificIds.includes(a.id) &&
                    !a.isMath &&
                    !a.isHerramienta &&
                    (!MATH_ONLY_IDS.has(a.id) || materiaActiva === 'MATEMATICAS')
                );
                const gestionApps = GESTION_IDS.map(id => getToolData(id)).filter(Boolean);
                const iaApps = IA_IDS.map(id => getToolData(id)).filter(Boolean);
                const recursos = recursosPorMateria[materiaActiva];

                const miniCard = (app, onClick) => (
                    <div key={app.id} onClick={onClick}
                        style={{ position: 'relative', background: '#ffffbf', borderRadius: 15, padding: '12px 10px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.15)', border: `2px solid ${app.color || '#ddd'}30`, transition: 'transform 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                        <NuevoBadge id={app.id} />{GAME_INFO[app.id] && (
                            <button onClick={e => { e.stopPropagation(); setInfoModal({ info: GAME_INFO[app.id], name: app.name || app.label, color: app.color, emoji: app.emoji, img: app.img }); }}
                                title="Info"
                                style={{ position:'absolute', top:5, left:5, background:'rgba(255,255,255,0.85)', border:'none', borderRadius:5, padding:'2px 5px', cursor:'pointer', color: app.color, fontWeight:700, fontSize:'0.7rem', lineHeight:1 }}>ℹ</button>
                        )}
                        <div style={{ width: 46, height: 46, margin: '0 auto 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${app.color || '#999'}18`, borderRadius: 12 }}>
                            {app.img
                                ? <img src={app.img} alt={app.name} style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 8 }} />
                                : <span style={{ fontSize: 26 }}>{app.emoji}</span>}
                        </div>
                        <h4 style={{ margin: 0, color: app.color || '#333', fontSize: '0.8rem', fontWeight: 700, lineHeight: 1.2 }}>{app.name || app.label}</h4>
                    </div>
                );

                return (
                    <div>
                        {/* Sub-tabs materias */}
                        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, marginBottom: 24, scrollbarWidth: 'none' }}>
                            {MATERIAS_CONFIG.map(m => (
                                <button key={m.id}
                                    onClick={() => {
                                        setMateriaActiva(m.id);
                                        cargarRecursosPorMateria(m.id);
                                        if (MATERIA_ROUTE[m.id]) window.history.pushState({}, '', `/${MATERIA_ROUTE[m.id]}`);
                                    }}
                                    style={{ flexShrink: 0, padding: '8px 16px', borderRadius: 20, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.2s', whiteSpace: 'nowrap',
                                        background: materiaActiva === m.id ? m.color : 'rgba(255,255,255,0.18)',
                                        color: materiaActiva === m.id ? 'white' : 'rgba(255,255,255,0.8)',
                                        boxShadow: materiaActiva === m.id ? `0 3px 12px ${m.color}66` : 'none' }}
                                >{m.emoji} {m.label}</button>
                            ))}
                        </div>

                        {/* Acceso a las fichas imprimibles de la materia */}
                        {/* Puede haber varios centros por materia (Idiomas: inglés y francés) */}
                        {[].concat(FICHAS_DE_MATERIA[materiaActiva] || []).map((fm) => (
                                <div key={fm.materia || 'mates'} onClick={() => {
                                    if (fm.materia) { window.history.pushState({}, '', `/fichas/${fm.ruta || fm.materia}`); setJuegoActivo({ tipoJuego: 'FICHAS_MATERIA', materia: fm.materia }); }
                                    else { window.history.pushState({}, '', '/fichas'); setZonaActiva('MATH'); setJuegoActivo({ tipoJuego: 'FICHAS_MW' }); }
                                }}
                                    style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 18, cursor: 'pointer', marginBottom: 24, background: `linear-gradient(135deg, ${fm.color}, #c0392b)`, color: 'white', boxShadow: `0 8px 22px ${fm.color}55`, flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: 36 }}>{fm.emoji}</span>
                                    <span style={{ flex: 1, minWidth: 200 }}>
                                        <span style={{ display: 'block', fontWeight: 900, fontSize: '1.15rem' }}>{fm.titulo} para imprimir y corregir en la pizarra</span>
                                        <span style={{ fontSize: '0.88rem', opacity: 0.92 }}>Colecciones listas por curso, crea las tuyas, reparte el PDF y corrige en clase paso a paso.</span>
                                    </span>
                                    <span style={{ background: 'white', color: fm.color, fontWeight: 900, borderRadius: 20, padding: '8px 16px' }}>Abrir ›</span>
                                </div>
                        ))}

                        {/* Herramientas específicas */}
                        {specificApps.length > 0 && (<>
                            <h3 style={{ color: materia.color, textShadow: '0 1px 3px rgba(0,0,0,0.4)', marginBottom: 14, marginTop: 0, fontSize: '1.1rem' }}>
                                {materia.emoji} Herramientas de {materia.label}
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 14, marginBottom: 28 }}>
                                {specificApps.map(app => miniCard(app, () => openById(app.id)))}
                            </div>
                        </>)}

                        {/* Juegos universales */}
                        <h3 style={{ color: '#f1c40f', textShadow: '0 1px 3px rgba(0,0,0,0.5)', marginBottom: 14, fontSize: '1.05rem' }}>
                            🎮 Juegos para tu clase
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 12, marginBottom: 28 }}>
                            {universalApps.map(app => miniCard(app, () => abrirJuego(app.id)))}
                        </div>

                        {/* Gestión aula */}
                        <h3 style={{ color: 'rgba(255,255,255,0.85)', textShadow: '0 1px 3px rgba(0,0,0,0.4)', marginBottom: 14, fontSize: '1.05rem' }}>
                            🏫 Siempre disponibles
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 12, marginBottom: 28 }}>
                            {gestionApps.map(app => miniCard(app, () => openById(app.id)))}
                        </div>

                        {/* Crea tu app con IA */}
                        {iaApps.length > 0 && (<>
                            <h3 style={{ color: '#0ea5e9', textShadow: '0 1px 3px rgba(0,0,0,0.4)', marginBottom: 14, fontSize: '1.05rem' }}>
                                🤖 Crea tu app con IA
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 12, marginBottom: 28 }}>
                                {iaApps.map(app => miniCard(app, () => openById(app.id)))}
                            </div>
                        </>)}

                        {/* Recursos de la comunidad */}
                        <h3 style={{ color: materia.color, textShadow: '0 1px 3px rgba(0,0,0,0.4)', marginBottom: 14, fontSize: '1.05rem' }}>
                            📚 Recursos de la comunidad
                        </h3>
                        {!recursos && !cargandoRecursosMat && (
                            <button onClick={() => cargarRecursosPorMateria(materiaActiva)}
                                style={{ background: materia.color, color: 'white', border: 'none', borderRadius: 12, padding: '12px 24px', cursor: 'pointer', fontWeight: 700, fontSize: '0.95rem' }}>
                                Cargar recursos de {materia.label}
                            </button>
                        )}
                        {cargandoRecursosMat && <p style={{ color: 'rgba(255,255,255,0.7)' }}>⏳ Cargando recursos...</p>}
                        {recursos && recursos.length === 0 && (
                            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>No se encontraron recursos de la comunidad para esta materia aún.</p>
                        )}
                        {recursos && recursos.length > 0 && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, marginBottom: 20 }}>
                                {recursos.map(r => (
                                    <ResourceCard key={r.id} r={r} onClick={() => procesarClickTarjeta(r)} />
                                ))}
                            </div>
                        )}
                    </div>
                );
            })()}

            {/* ── VISTA TODAS LAS APLICACIONES ── */}
            {tabPrincipal === 'TODAS' && <>

            {/* --- SECCIÓN 1: JUEGOS EN VIVO (TODA LA CLASE) --- */}
            <h2 style={{ color: '#f1c40f', textShadow: '0 2px 4px rgba(0,0,0,0.8)', textAlign: 'center', marginBottom: '20px', marginTop: '30px' }}>
                📡 Juegos para toda la clase (En Vivo)
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px', maxWidth: '700px', margin: '0 auto 40px auto' }}>
                {APPS.filter(app => app.isLive).map(app => (
                    <div key={app.id} onClick={() => abrirJuego(app.id)} style={{ position: 'relative', background: '#fff', borderRadius: '20px', padding: '20px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.3)', border: `4px solid ${app.color}`, transition: 'transform 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <NuevoBadge id={app.id} />{GAME_INFO[app.id] && (
                            <button
                                onClick={e => { e.stopPropagation(); setInfoModal({ info: GAME_INFO[app.id], name: app.name, color: app.color, emoji: app.emoji, img: app.img }); }}
                                title="Información"
                                style={{ position:'absolute', top:8, left:8, background: `${app.color}22`, border:`1px solid ${app.color}44`, borderRadius:8, padding:'3px 7px', cursor:'pointer', color: app.color, fontWeight:700, fontSize:'0.78rem', lineHeight:1 }}
                            >ℹ</button>
                        )}
                        <div style={{ width: '80px', height: '80px', marginBottom: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {app.img
                                ? <img src={app.img} alt={app.name} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '15px' }} />
                                : <span style={{ fontSize: '52px', lineHeight: 1 }}>{app.emoji}</span>
                            }
                        </div>
                        <h3 style={{ margin: 0, color: app.color, fontSize: '1.4rem', fontWeight: 'bold' }}>{app.name}</h3>
                        <p style={{ margin: '10px 0 0 0', fontSize: '0.9rem', color: '#555', lineHeight: '1.3' }}>{t(app.desc)}</p>
                    </div>
                ))}
            </div>

            {/* --- SECCIÓN 2: JUEGOS INDIVIDUALES / PEQUEÑOS GRUPOS --- */}
            <h2 style={{ color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.5)', textAlign: 'center', marginBottom: '20px', marginTop: '20px' }}>
                🕹️ Juegos de uno a tres jugadores
            </h2>





            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px', marginBottom: '40px' }}>
                {APPS.filter(app => !app.isLive && !app.isMath && !app.isHerramienta).map(app => (
                    <div key={app.id} style={{ position:'relative', background: '#ffffbf', borderRadius: '15px', padding: '15px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.2)', transition: 'transform 0.2s' }}
                        onClick={() => abrirJuego(app.id)}>
                        {app.shareable && (
                            <button
                                onClick={e => {
                                    e.stopPropagation();
                                    // pikt.es/<id>: sin sesión, Login abre directamente la página del juego
                                    const url = app.shareUrl || `${window.location.origin}/${app.id.toLowerCase()}`;
                                    setShareModal({ url, titulo: app.name, juegoId: app.id });
                                }}
                                title="Compartir"
                                style={{ position:'absolute', top:6, right:6, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 5px', cursor:'pointer', display:'flex', alignItems:'center', color: app.color }}
                            >
                                <Share2 size={13}/>
                            </button>
                        )}
                        <NuevoBadge id={app.id} />{GAME_INFO[app.id] && (
                            <button
                                onClick={e => { e.stopPropagation(); setInfoModal({ info: GAME_INFO[app.id], name: app.name, color: app.color, emoji: app.emoji, img: app.img }); }}
                                title="Información"
                                style={{ position:'absolute', top:6, left:6, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 6px', cursor:'pointer', color: app.color, fontWeight:700, fontSize:'0.75rem', lineHeight:1 }}
                            >ℹ</button>
                        )}
                        <div style={{ width: '60px', height: '60px', margin: '0 auto 10px auto', background: 'transparent', borderRadius: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white' }}>
                            {app.img ? (
                            <img src={app.img} alt={app.name} style={{ width: '60px', height: '60px', objectFit: 'contain', borderRadius: '15px' }} onError={(e) => e.target.style.display = 'none'} />
                            ) : (
                                    <span style={{ fontSize: '45px', lineHeight: '1' }}>{app.emoji}</span>
                                )}
                        </div>
                        <h4 style={{ margin: 0, color: '#333', fontSize: '0.9rem' }}>{app.name}</h4>
                        {piBadge(app.id, app.name)}
                    </div>
                ))}
            </div>
            {/* --- SECCIÓN: HERRAMIENTAS CLASE --- */}
            <h2 style={{ color: 'white', textShadow: '0 2px 4px rgba(0,0,0,0.5)', textAlign: 'center', marginBottom: '20px', marginTop: '30px' }}>
                🛠️ Herramientas Clase
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: esMovilVista ? '1fr 1fr' : 'repeat(auto-fit, minmax(140px, 1fr))', gap: '15px', marginBottom: '40px', maxWidth: '900px', margin: '0 auto 40px auto' }}>
                {herramientasClase().map(tool => (
                    <div key={tool.id} onClick={() => conRutaAlumno(tool.id, tool.action)} style={{ background: '#ffffbf', borderRadius: '15px', padding: '15px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.2)', transition: 'transform 0.2s', border: `2px solid ${tool.color}20`, position: 'relative' }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                        {tool.shareable && (
                            <button
                                onClick={e => {
                                    e.stopPropagation();
                                    const url = tool.shareUrl || `${basePublica()}?juego=${tool.id.toLowerCase()}`;
                                    setShareModal({ url, titulo: tool.label, juegoId: tool.id });
                                }}
                                title="Compartir"
                                style={{ position:'absolute', top:6, right:6, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 5px', cursor:'pointer', display:'flex', alignItems:'center', color: tool.color }}
                            >
                                <Share2 size={13}/>
                            </button>
                        )}
                        <NuevoBadge id={tool.id} />{GAME_INFO[tool.id] && (
                            <button
                                onClick={e => { e.stopPropagation(); setInfoModal({ info: GAME_INFO[tool.id], name: tool.label, color: tool.color, emoji: tool.emoji, img: tool.img }); }}
                                title="Información"
                                style={{ position:'absolute', top:6, left:6, background:'rgba(255,255,255,0.8)', border:'none', borderRadius:6, padding:'3px 6px', cursor:'pointer', color: tool.color, fontWeight:700, fontSize:'0.75rem', lineHeight:1 }}
                            >ℹ</button>
                        )}
                        <div style={{ width: '52px', height: '52px', margin: '0 auto 10px auto', display: 'flex', justifyContent: 'center', alignItems: 'center', background: `${tool.color}18`, borderRadius: '12px' }}>
                            {tool.img
                                ? <img src={tool.img} alt={tool.label} style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
                                : <span style={{ fontSize: '28px', lineHeight: 1 }}>{tool.emoji}</span>
                            }
                        </div>
                        <h4 style={{ margin: 0, color: tool.color, fontSize: '0.88rem', fontWeight: 700 }}>{tool.label}</h4>
                        {tool.id === 'MATH_WORLD_PORTAL' ? piBadgeMathWorld() : piBadge(tool.id, tool.label)}
                    </div>
                ))}
            </div>

            </>}


            {/* FOOTER DE LICENCIA (PANTALLA PRINCIPAL) */}
            {/* ========================================= */}
            <div style={{ textAlign: 'center', padding: '20px', marginTop: '16px', fontSize: '0.85rem', color: '#fff', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                <a href="https://github.com/goladen/educando" target="_blank" rel="noopener noreferrer" style={{ color: '#f1c40f', fontWeight: 'bold', textDecoration: 'none' }}>Pikt.es</a>
                {' '}© 2025 by{' '}
                <a href="https://pikt.es" target="_blank" rel="noopener noreferrer" style={{ color: '#fff', textDecoration: 'none' }}>Pikt</a>
                {' '}is licensed under{' '}
                <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener noreferrer" style={{ color: '#fff', textDecoration: 'underline' }}>Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International</a>

                <span style={{ display: 'inline-flex', alignItems: 'center', marginLeft: '8px', gap: '3px', verticalAlign: 'middle', filter: 'invert(1)' /* Pone los iconos blancos */ }}>
                    <img src="https://mirrors.creativecommons.org/presskit/icons/cc.svg" alt="CC" style={{ width: '1.2em', height: '1.2em' }} />
                    <img src="https://mirrors.creativecommons.org/presskit/icons/by.svg" alt="BY" style={{ width: '1.2em', height: '1.2em' }} />
                    <img src="https://mirrors.creativecommons.org/presskit/icons/nc.svg" alt="NC" style={{ width: '1.2em', height: '1.2em' }} />
                    <img src="https://mirrors.creativecommons.org/presskit/icons/nd.svg" alt="ND" style={{ width: '1.2em', height: '1.2em' }} />
                </span>
            </div>

       
    
        </div>
    );
}

// MODAL DE INFORMACIÓN DE JUEGO/HERRAMIENTA
function InfoModal({ info, name, color, emoji, img, onClose }) {
    const t = useT();
    if (!info) return null;
    return (
        <div
            onClick={onClose}
            style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
        >
            <div
                onClick={e => e.stopPropagation()}
                style={{ background: '#fff', borderRadius: 20, maxWidth: 520, width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}
            >
                {/* Header */}
                <div style={{ background: color, borderRadius: '20px 20px 0 0', padding: '20px 20px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {img
                            ? <img src={img} alt={name} style={{ width: 44, height: 44, objectFit: 'contain', borderRadius: 10 }} />
                            : <span style={{ fontSize: 32 }}>{emoji}</span>
                        }
                    </div>
                    <div style={{ flex: 1 }}>
                        <h2 style={{ margin: 0, color: 'white', fontSize: '1.3rem', fontWeight: 800 }}>{name}</h2>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                            {info.etapas?.map(e => (
                                <span key={e} style={{ background: 'rgba(255,255,255,0.25)', color: 'white', borderRadius: 20, padding: '2px 10px', fontSize: '0.72rem', fontWeight: 700 }}>{t(e)}</span>
                            ))}
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', borderRadius: 10, width: 32, height: 32, cursor: 'pointer', fontWeight: 700, fontSize: '1rem', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                </div>

                {/* Body */}
                <div style={{ padding: '18px 20px 20px' }}>
                    {/* Materias */}
                    <div style={{ marginBottom: 14 }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{t('Materias')}</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {info.materias?.map(m => (
                                <span key={m} style={{ background: (MATERIA_COLORS[m] || '#607D8B') + '20', color: MATERIA_COLORS[m] || '#607D8B', border: `1px solid ${MATERIA_COLORS[m] || '#607D8B'}50`, borderRadius: 20, padding: '3px 12px', fontSize: '0.78rem', fontWeight: 700 }}>{t(m)}</span>
                            ))}
                        </div>
                    </div>

                    <InfoRow icon="📖" label="Descripción" text={info.descripcion} />
                    <InfoRow icon="❓" label="Tipo de preguntas" text={info.tipoPreguntas} />
                    <InfoRow icon="📚" label="Biblioteca incorporada" text={info.biblioteca} />
                    <InfoRow icon="👥" label="Multijugador" text={info.multiplayer} />
                </div>
            </div>
        </div>
    );
}

function InfoRow({ icon, label, text }) {
    const t = useT();
    return (
        <div style={{ marginBottom: 12, padding: '10px 14px', background: '#F8FAFC', borderRadius: 12, borderLeft: '3px solid #E2E8F0' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 3 }}>{icon} {t(label)}</div>
            <div style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.5 }}>{t(text)}</div>
        </div>
    );
}

// MODAL: elegir entre presentar en vivo o jugar en solitario (PiLive)
function ModalEligeModoPiLive({ recurso, onPresentar, onJugarSolo, onTarjetas, onMandos, onClose }) {
    const [verImprimir, setVerImprimir] = useState(false); // 🖨️ tarjetas de respuesta sin salir de PiLive
    if (verImprimir) return <Suspense fallback={null}><ImprimirTarjetas onClose={() => setVerImprimir(false)} /></Suspense>;
    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 5000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '20px', textAlign: 'center', maxWidth: '420px', width: '90%' }}>
                <h2 style={{ color: '#2c3e50', margin: '0 0 6px 0' }}>🎮 {recurso.titulo}</h2>
                <p style={{ color: '#7f8c8d', fontSize: '0.9rem', margin: '0 0 20px 0' }}>¿Cómo quieres jugar?</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button onClick={onPresentar} style={{ padding: '15px', background: '#9C27B0', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.05rem', cursor: 'pointer', fontWeight: 'bold' }}>🖥️ Presentar en vivo</button>
                    <button onClick={onJugarSolo} style={{ padding: '15px', background: '#3498db', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.05rem', cursor: 'pointer', fontWeight: 'bold' }}>🙋 Jugar yo solo</button>
                    {onTarjetas && <button onClick={onTarjetas} title='Los alumnos levantan una tarjeta impresa y la cámara la lee' style={{ padding: '12px 15px', background: '#0f766e', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.05rem', cursor: 'pointer', fontWeight: 'bold', lineHeight: 1.3 }}>🃏 Con tarjetas (sin móviles)<br /><span style={{ fontSize: '0.78rem', fontWeight: 600, opacity: 0.9 }}>Letras A-D o números 0-99 · las lee la cámara</span></button>}
                    {onMandos && <button onClick={onMandos} title='Cada alumno responde A-D con un mando micro:bit (antena por USB)' style={{ padding: '12px 15px', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.05rem', cursor: 'pointer', fontWeight: 'bold', lineHeight: 1.3 }}>🎮 Con mandos micro:bit<br /><span style={{ fontSize: '0.78rem', fontWeight: 600, opacity: 0.9 }}>Responden con la placa; la antena va por USB</span></button>}
                    {onTarjetas && <button onClick={() => setVerImprimir(true)} title='PDF con una tarjeta por alumno para jugar «Con tarjetas»' style={{ padding: '10px 15px', background: 'white', color: '#0f766e', border: '2px dashed #0f766e', borderRadius: '10px', fontSize: '0.95rem', cursor: 'pointer', fontWeight: 'bold' }}>🖨️ Imprimir tarjetas de respuesta</button>}
                    <button onClick={onClose} style={{ marginTop: '6px', background: 'transparent', border: 'none', color: '#999', cursor: 'pointer' }}>Cancelar</button>
                </div>
            </div>
        </div>
    );
}

// Pantalla inicial de PiLive: las formas de jugar + imprimir tarjetas de respuesta
const FORMAS_PILIVE = [
    { icono: '🖥️', titulo: 'Presentar en vivo', sub: 'Con móviles, tablets u ordenadores', texto: 'Proyectas las preguntas y cada alumno entra con el código o el QR desde su dispositivo. Ranking en directo.', color: '#9C27B0' },
    { icono: '🙋', titulo: 'Jugar yo solo', sub: 'Práctica individual', texto: 'Un alumno repasa el recurso por su cuenta: eliges hojas, número de preguntas y orden.', color: '#3498db' },
    { icono: '🃏', titulo: 'Con tarjetas', sub: 'Sin móviles para los alumnos', texto: 'Cada alumno tiene una tarjeta impresa y la gira para elegir A, B, C o D. La cámara lee toda la clase de una vez.', color: '#0f766e', tarjetas: 'letras' },
    { icono: '🔢', titulo: 'Con tarjetas de números', sub: 'Respuestas de 0 a 99', texto: 'Dos pentágonos a doble cara por alumno: uno para las decenas y otro para las unidades. Para preguntas cuya respuesta es un número.', color: '#b45309', tarjetas: 'numeros' },
    { icono: '📱', titulo: 'Tu móvil como cámara', sub: 'Si el aula no tiene webcam', texto: 'Dentro de «Con tarjetas», escaneas un QR con tu móvil y él lee las tarjetas mientras la pizarra muestra las preguntas.', color: '#0e7490' },
    { icono: '🎮', titulo: 'Con mandos micro:bit', sub: 'Una placa por alumno', texto: 'Responden A-D con los botones de la micro:bit. Otra placa conectada por USB hace de antena (Chrome o Edge).', color: '#1e3a8a' },
];
function FormasJugarPiLive({ color, onImprimir, onBuscar, onCalculo }) {
    const t = useT();
    return (
        <div style={{ background: 'white', borderRadius: 16, padding: '18px 16px', marginBottom: 22, boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 4px', color, textAlign: 'center' }}>🎯 {t('Formas de jugar')}</h3>
            <p style={{ margin: '0 0 14px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>{t('Elige un juego en «🔍 Buscar Juegos para Presentar» y, al pulsarlo, decides cómo jugar.')}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                {FORMAS_PILIVE.map((f) => (
                    <div key={f.titulo} style={{ border: `2px solid ${f.color}22`, borderLeft: `5px solid ${f.color}`, borderRadius: 12, padding: '10px 12px', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <div style={{ fontWeight: 800, color: f.color, fontSize: '1rem' }}>{f.icono} {t(f.titulo)}</div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.4 }}>{t(f.sub)}</div>
                        <div style={{ fontSize: '0.86rem', color: '#334155', lineHeight: 1.45, flex: 1 }}>{t(f.texto)}</div>
                        {f.tarjetas && <button onClick={() => onImprimir(f.tarjetas)} style={{ marginTop: 6, padding: '8px 10px', background: f.color, color: 'white', border: 'none', borderRadius: 8, fontWeight: 'bold', cursor: 'pointer', fontSize: '0.88rem' }}>🖨️ {t('Crear e imprimir tarjetas (PDF)')}</button>}
                    </div>
                ))}
            </div>
            <button onClick={onCalculo} style={{ marginTop: 12, width: '100%', padding: '14px 16px', background: 'linear-gradient(90deg, #7c3aed, #2563eb)', color: 'white', border: 'none', borderRadius: 14, cursor: 'pointer', textAlign: 'left', font: 'inherit' }}>
                <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>🧮 {t('Cálculo PiKT: listo para jugar')}</span><br />
                <span style={{ fontSize: '0.88rem' }}>{t('Sumas, restas, multiplicaciones, divisiones, combinadas… Eliges operaciones y nivel, sin crear nada. Vale para todas las formas de jugar.')}</span>
            </button>
            <div style={{ textAlign: 'center', marginTop: 14 }}>
                <button onClick={onBuscar} style={{ padding: '10px 22px', background: color, color: 'white', border: 'none', borderRadius: 20, fontWeight: 'bold', cursor: 'pointer' }}>🔍 {t('Buscar un juego para presentar')}</button>
            </div>
        </div>
    );
}

// MODAL: configurar partida individual de PiLive (hojas, cantidad, aleatorio)
function ModalConfigSoloPiLive({ recurso, onStart, onClose }) {
    const hojas = (recurso.hojas && recurso.hojas.length > 0) ? recurso.hojas : null;
    const [seleccion, setSeleccion] = useState(() => hojas ? hojas.map((_, i) => i) : []);

    const poolDisponible = React.useMemo(() => {
        let pool = [];
        if (hojas) {
            seleccion.forEach(i => pool.push(...(hojas[i]?.preguntas || [])));
        } else {
            pool = recurso.preguntas || [];
        }
        // En modo solo no se pueden evaluar los dibujos → se descartan
        return pool.filter(p => p && p.tipo !== 'DIBUJO');
    }, [seleccion, hojas, recurso.preguntas]);

    const [cantidad, setCantidad] = useState(() => Math.min(parseInt(recurso.config?.numPreguntas) || 10, Math.max(1, poolDisponible.length || 1)));
    const [aleatorio, setAleatorio] = useState(recurso.config?.aleatorio !== false);

    useEffect(() => {
        setCantidad(c => Math.min(Math.max(1, c), Math.max(1, poolDisponible.length)));
    }, [poolDisponible.length]);

    const toggleHoja = (i) => {
        setSeleccion(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i].sort((a, b) => a - b));
    };

    const empezar = () => {
        if (poolDisponible.length === 0) return alert("Selecciona al menos una hoja con preguntas.");
        let pool = [...poolDisponible];
        if (aleatorio) pool.sort(() => Math.random() - 0.5);
        pool = pool.slice(0, cantidad);
        const hojaNombreSeleccionada = hojas
            ? seleccion.map(i => hojas[i]?.nombreHoja || hojas[i]?.nombre || `Hoja ${i + 1}`).join(', ')
            : '';
        onStart(pool, hojaNombreSeleccionada);
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 5000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '20px', textAlign: 'left', maxWidth: '440px', width: '90%' }}>
                <h2 style={{ color: '#2c3e50', margin: '0 0 6px 0', textAlign: 'center' }}>🙋 Configurar partida</h2>
                <p style={{ color: '#7f8c8d', fontSize: '0.85rem', margin: '0 0 16px 0', textAlign: 'center' }}>{recurso.titulo}</p>

                {hojas && hojas.length > 1 && (
                    <div style={{ marginBottom: 16 }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', marginBottom: 8 }}>📋 Elige una o varias hojas:</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
                            {hojas.map((h, i) => (
                                <label key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: '#f8f9fa', borderRadius: 8, cursor: 'pointer', fontSize: '0.88rem' }}>
                                    <input type="checkbox" checked={seleccion.includes(i)} onChange={() => toggleHoja(i)} />
                                    <span style={{ flex: 1 }}>📄 {h.nombreHoja || h.nombre || `Hoja ${i + 1}`}</span>
                                    <span style={{ color: '#999', fontSize: '0.78rem' }}>{h.preguntas?.length || 0} preg.</span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                <div style={{ marginBottom: 14 }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>❓ Número de preguntas</label>
                    <input type="number" min={1} max={Math.max(1, poolDisponible.length)}
                        value={cantidad}
                        onChange={e => setCantidad(Math.min(Math.max(1, parseInt(e.target.value) || 1), Math.max(1, poolDisponible.length)))}
                        style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #ddd', width: 100, fontSize: '0.95rem' }} />
                    <span style={{ color: '#999', fontSize: '0.82rem', marginLeft: 8 }}>/ {poolDisponible.length} disponibles</span>
                </div>

                <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
                        <input type="checkbox" checked={aleatorio} onChange={e => setAleatorio(e.target.checked)} />
                        🔀 Orden aleatorio
                    </label>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={empezar} disabled={poolDisponible.length === 0} style={{ flex: 1, padding: '12px', background: poolDisponible.length === 0 ? '#bbb' : '#27ae60', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: poolDisponible.length === 0 ? 'default' : 'pointer' }}>▶️ Empezar</button>
                    <button onClick={onClose} style={{ padding: '12px 16px', background: '#eee', border: 'none', borderRadius: '10px', cursor: 'pointer', color: '#555' }}>Cancelar</button>
                </div>
            </div>
        </div>
    );
}

// TARJETA DE RECURSO IDENTIFICADA POR COLOR Y SIN DATOS DE PROFESOR
export const ResourceCard = ({ r, onClick }) => {
    const appInfo = getAppInfo(r.tipoJuego);
    const isLive = esJuegoEnVivo(r);
    const [mostrarOpciones, setMostrarOpciones] = useState(false);
    const [copiado, setCopiado] = useState(null);
    // ❤️ Me gusta (uno por navegador) y partidas jugadas
    const valorable = !!r.id && !r.esPikt && !String(r.id).startsWith('fake') && !String(r.id).startsWith('pikt');
    const [gusta, setGusta] = useState(() => valorable && meGusta(r.id));
    const [likes, setLikes] = useState(Number(r.likes) || 0);
    const [enviandoLike, setEnviandoLike] = useState(false);
    const pulsarLike = async (e) => {
        e.stopPropagation();
        if (!valorable || enviandoLike) return;
        setEnviandoLike(true);
        const antes = gusta;
        setGusta(!antes); setLikes((n) => Math.max(0, n + (antes ? -1 : 1)));
        try { await alternarMeGusta(r); }
        catch { setGusta(antes); setLikes((n) => Math.max(0, n + (antes ? 1 : -1))); }
        setEnviandoLike(false);
    };
    const esBurbujasPikatron = r.tipoJuego === 'CAZABURBUJAS' || r.tipoJuego === 'PIKATRON';
    const [modoEnlace, setModoEnlace] = useState(r.tipoJuego === 'PIKATRON' ? 'PIKATRON' : 'BURBUJAS');

    const hojas = ['General', ...(r.hojas?.map(h => h.nombreHoja).filter(Boolean) || [])];

    const copiarEnlace = (e, hoja) => {
        e.stopPropagation();
        let url = `${window.location.origin}/?r=${r.id}&h=${encodeURIComponent(hoja)}`;
        if (esBurbujasPikatron) url += `&m=${modoEnlace}`;
        navigator.clipboard.writeText(url).then(() => {
            setCopiado(hoja);
            setMostrarOpciones(false);
            setTimeout(() => setCopiado(null), 2500);
        });
    };

    const toggleOpciones = (e) => {
        e.stopPropagation();
        setMostrarOpciones(v => !v);
    };

    return (
        <div onClick={onClick} style={{ background: '#e3f2fd', padding: '15px', borderRadius: '12px', borderLeft: `6px solid ${appInfo.color}`, cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', height: '80%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid #eee', position: 'relative' }}>
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h4 style={{ margin: 0, color: '#333', fontSize: '1.05rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '75%' }} title={r.titulo}>{r.titulo}</h4>
                    <span style={{ background: appInfo.color, color: 'white', padding: '3px 8px', borderRadius: '10px', fontSize: '0.65rem', fontWeight: 'bold' }}>{appInfo.name}</span>
                </div>

                <div style={{ fontSize: '0.85rem', color: '#555', background: '#f9f9f9', padding: '8px', borderRadius: '8px' }}>
                    {r.esPikt && (
                        <div style={{ display: 'inline-block', marginBottom: 6, background: '#009688', color: 'white', borderRadius: 8, padding: '2px 8px', fontSize: '0.7rem', fontWeight: 800 }}
                            title="Preguntas de las herramientas de PiKT, ordenadas por etapa y materia">π Preguntas de PiKT</div>
                    )}
                    {r.tipoJuegoOriginal && (
                        <div style={{ display: 'inline-block', marginBottom: 6, marginLeft: r.esPikt ? 6 : 0, background: '#7c3aed', color: 'white', borderRadius: 8, padding: '2px 8px', fontSize: '0.7rem', fontWeight: 800 }}
                            title="Recurso de otro juego con preguntas de 4 respuestas: se juega también en PiLive">↪ De {(APPS.find(a => a.id === r.tipoJuegoOriginal) || {}).name || r.tipoJuegoOriginal}</div>
                    )}
                    <div style={{ marginBottom: '4px' }}><b>📚 Tema:</b> {r.temas || 'General'}</div>
                    <div style={{ marginBottom: '4px' }}><b>🎓 Ciclo:</b> {r.ciclo || r.config?.ciclo || 'Todos'}</div>
                    <div style={{ color: '#888', fontSize: '0.75rem', marginTop: '6px' }}>
                        <b>Niveles/Hojas:</b> {r.hojas?.map(h => h.nombreHoja).join(', ') || 'Nivel 1'}
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ background: '#eee', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold', color: '#555' }}>
                    <Key size={12} style={{ verticalAlign: 'middle' }} /> {r.accessCode || '---'}
                </span>
                {valorable && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <span title="Veces que se ha jugado" style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#555' }}>▶ {Number(r.playCount) || 0}</span>
                        <button onClick={pulsarLike} disabled={enviandoLike} title={gusta ? 'Quitar «me gusta»' : 'Me gusta'}
                            style={{ border: `1px solid ${gusta ? '#e11d48' : '#ddd'}`, background: gusta ? '#ffe4e6' : 'white', color: gusta ? '#e11d48' : '#888', borderRadius: 999, padding: '2px 8px', fontSize: '0.75rem', fontWeight: 'bold', cursor: 'pointer' }}>
                            {gusta ? '❤️' : '🤍'} {likes}
                        </button>
                    </span>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {/* Ficha en papel del recurso */}
                    <BotonPdfRecurso recurso={r} style={{ padding: '4px 8px', fontSize: '0.72rem' }} />
                    {/* Botón enlace directo */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={toggleOpciones}
                            title="Copiar enlace directo"
                            style={{ background: copiado ? '#27ae60' : '#f0f4ff', border: `1.5px solid ${copiado ? '#27ae60' : '#c5cfe8'}`, borderRadius: 8, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', fontWeight: 700, color: copiado ? 'white' : '#3d5afe', transition: 'all 0.2s' }}>
                            <Link2 size={13}/>
                            {copiado ? `✅ Copiado` : 'Enlace'}
                        </button>

                        {/* Dropdown de hojas */}
                        {mostrarOpciones && (
                            <div onClick={e => e.stopPropagation()}
                                style={{ position: 'absolute', bottom: '110%', right: 0, background: 'white', border: '1.5px solid #dce3f5', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.15)', zIndex: 999, minWidth: 175, overflow: 'hidden' }}>
                                {esBurbujasPikatron && (
                                    <div style={{ padding: '8px 10px', borderBottom: '1px solid #f0f0f0' }}>
                                        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#888', marginBottom: 5, textTransform: 'uppercase', letterSpacing: 1 }}>Modo</div>
                                        <div style={{ display: 'flex', gap: 4 }}>
                                            {[['BURBUJAS', '🔵 Burbujas'], ['TEST', '📝 Test'], ['PIKATRON', '⚡ Pikatron'], ['PLATAFORMAS', '🕹️ Plat.']].map(([m, label]) => (
                                                <button key={m} onClick={e => { e.stopPropagation(); setModoEnlace(m); }}
                                                    style={{ flex: 1, padding: '4px 2px', border: `1.5px solid ${modoEnlace === m ? '#3d5afe' : '#ddd'}`, borderRadius: 6, background: modoEnlace === m ? '#f0f4ff' : 'white', fontSize: '0.62rem', cursor: 'pointer', fontWeight: modoEnlace === m ? 700 : 400, color: modoEnlace === m ? '#3d5afe' : '#555', whiteSpace: 'nowrap' }}>
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <div style={{ padding: '7px 12px', fontSize: '0.7rem', fontWeight: 700, color: '#888', borderBottom: '1px solid #f0f0f0', textTransform: 'uppercase', letterSpacing: 1 }}>
                                    Elegir hoja
                                </div>
                                {hojas.map(hoja => (
                                    <button key={hoja} onClick={e => copiarEnlace(e, hoja)}
                                        style={{ display: 'block', width: '100%', padding: '9px 14px', border: 'none', background: 'transparent', textAlign: 'left', cursor: 'pointer', fontSize: '0.85rem', color: '#333', fontFamily: 'inherit' }}
                                        onMouseEnter={e => e.currentTarget.style.background = '#f0f4ff'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        🔗 {hoja}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    {isLive ? <Zap size={20} color={appInfo.color} style={{ opacity: 0.8 }} /> : <Play size={20} color={appInfo.color} style={{ opacity: 0.8 }} />}
                </div>
            </div>
        </div>
    );
};

// --- NUEVO COMPONENTE ENVOLTORIO PARA ENLACES DIRECTOS A Q-SENDER ---
const QuestionSenderWrapper = ({ onHome, initialJuegoActivo, usuario = null }) => {
    const [qsCode, setQsCode] = useState('');
    const [juegoActivo, setJuegoActivo] = useState(initialJuegoActivo);
    const [loadingMsg, setLoadingMsg] = useState('');

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const codeFromUrl = params.get('c'); // Detecta si la url es ?c=A1B2C
        if (codeFromUrl && !juegoActivo) {
            setQsCode(codeFromUrl.toUpperCase());
            abrirCliente(codeFromUrl.toUpperCase());
        }
    }, []);

    const abrirCliente = async (codeToUse) => {
        const targetCode = codeToUse || qsCode;
        if (!targetCode || targetCode.trim().length < 4) return alert("Introduce un código válido.");
        setLoadingMsg('Conectando...');

        const qSender = query(collection(db, 'resources'), where("hojasCodes", "array-contains", targetCode.toUpperCase().trim()));
        const snapSender = await getDocs(qSender);

        if (!snapSender.empty) {
            setJuegoActivo({
                ...snapSender.docs[0].data(),
                id: snapSender.docs[0].id,
                tipoJuego: 'QUESTION_SENDER',
                codigoInicial: targetCode.toUpperCase().trim()
            });
        } else {
            alert("Código de hoja no encontrado. Pídeselo a tu profesor.");
            if (window.location.search.includes('c=')) window.history.replaceState({}, '', '/q-sender');
        }
        setLoadingMsg('');
    };

    if (juegoActivo) {
        return <QuestionSenderClient usuario={usuario} onBack={() => { setJuegoActivo(null); window.history.replaceState({}, '', '/q-sender'); }} codigoInicial={juegoActivo.codigoInicial} />;
    }

    return (
        <div style={{ width: '100%', minHeight: '100vh', background: '#2c3e50', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
            <div style={{ background: 'white', padding: '40px', borderRadius: '20px', textAlign: 'center', maxWidth: '500px', width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
                <div style={{ marginBottom: '20px', fontSize: '80px', lineHeight: '1' }}>📮</div>
                <h2 style={{ color: '#2c3e50', margin: '0 0 10px 0' }}>Buzón de Preguntas</h2>
                <p style={{ color: '#7f8c8d', marginBottom: '30px' }}>Introduce el código de tu grupo para enviar preguntas.</p>

                <input value={qsCode} onChange={e => setQsCode(e.target.value.toUpperCase())} placeholder="CÓDIGO (Ej: A1B2)" style={{ width: '100%', padding: '15px', fontSize: '1.5rem', textAlign: 'center', borderRadius: '10px', border: '2px solid #bdc3c7', marginBottom: '20px', letterSpacing: '3px', textTransform: 'uppercase', boxSizing: 'border-box' }} maxLength={5} />

                <button onClick={() => abrirCliente()} disabled={!!loadingMsg} style={{ width: '100%', padding: '15px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer', marginBottom: '15px' }}>
                    {loadingMsg || 'ENTRAR'}
                </button>

                <button onClick={onHome} style={{ background: 'transparent', border: 'none', color: '#95a5a6', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}>Volver al inicio</button>
            </div>
        </div>
    );
};




// PÁGINA ESPECÍFICA DEL JUEGO
const SpecificGamePageInterno = ({ appData, onHome, onLoginRequest, usuario = null }) => {
    const t = useT();
    const [tab, setTab] = useState(appData.isLive ? 'LIVE' : 'SEARCH');
    const [filtros, setFiltros] = useState({ tema: '', ciclo: '', pais: '', region: '', poblacion: '', autor: '', orden: 'recientes' });
    const [mostrarMasFiltros, setMostrarMasFiltros] = useState(false);
    const [codigo, setCodigo] = useState('');
    const [resultados, setResultados] = useState([]);
const [entrando, setEntrando] = useState(false);
    // Live Alumno
    const [joinCode, setJoinCode] = useState('');
    const [joinName, setJoinName] = useState('');
    const [liveModeAlumno, setLiveModeAlumno] = useState(false);
    const [joinLiveTipoJuego, setJoinLiveTipoJuego] = useState('');
    const [isMathLiveAlumno, setIsMathLiveAlumno] = useState(false);
    // Gestor/Single Player
    const [liveModeHost, setLiveModeHost] = useState(false);
    const [hostConOperaciones, setHostConOperaciones] = useState(false); // PiLive con operaciones → motor MathLive
    const [hostRoomCode, setHostRoomCode] = useState('');
    const [juegoActivo, setJuegoActivo] = useState(null);
    const [recursoParaElegir, setRecursoParaElegir] = useState(null);
    const [selectorHojaRecurso, setSelectorHojaRecurso] = useState(null); // { recurso, hojas }
    const [eligiendoModoPiLive, setEligiendoModoPiLive] = useState(null);
    const [configSoloPiLive, setConfigSoloPiLive] = useState(null);
    const [verCalculo, setVerCalculo] = useState(false); // 🧮 PiLive de cálculo por defecto
    const [verImprimirTarjetas, setVerImprimirTarjetas] = useState(false); // 🖨️ tarjetas PiLive desde la pantalla inicial
    // En los juegos que admiten preguntas de PiKT, al entrar se lanza la búsqueda completa:
    // primero los recursos de los profes y detrás los de PiKT por etapa y materia.
    const buscarAlEntrarRef = useRef(null);
    // Paginación de la búsqueda (20 + «Ver más»): arriba, antes de cualquier return
    const paginaRef = useRef(null);
    const [hayMas, setHayMas] = useState(false);
    const [cargandoMas, setCargandoMas] = useState(false);
    useEffect(() => {
        if (juegoAdmitePikt(appData.id)) buscarAlEntrarRef.current?.();
    }, [appData.id]);
    // --- NUEVAS FUNCIONES DE SALIDA DIRECTA ---
    const handleExitGame = () => {
        if (appData.isMath) {
            window.history.pushState({}, '', '/math_world');
            window.dispatchEvent(new Event('popstate'));
        } else {
            setJuegoActivo(null);
        }
    };

    const handleVolverMenu = () => {
        if (appData.isMath) {
            window.history.pushState({}, '', '/math_world');
            window.dispatchEvent(new Event('popstate'));
        } else {
            onHome();
        }
    };

    if (juegoActivo) {
        // Usa handleExitGame en lugar de setJuegoActivo(null)
        if (appData.id === 'TRIGONOMETRIA' || juegoActivo.tipoJuego === 'TRIGONOMETRIA') return <><Trigonometria usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="TRIGONOMETRIA" /><FichaFlotante tema="trigonometria" alAbrir="usar" arriba={120} /></>;
        if (appData.id === 'PAU' || juegoActivo.tipoJuego === 'PAU') return <><PAU onExit={handleExitGame} /><BotonCalculadora app="PAU" /></>;
        if (appData.id === 'DERIVADAS' || juegoActivo.tipoJuego === 'DERIVADAS') return <><Derivadas usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="DERIVADAS" /><FichaFlotante tema="derivadas" alAbrir="usar" arriba={120} /></>;
        if (appData.id === 'GEOMETRIX' || juegoActivo.tipoJuego === 'GEOMETRIX') return <><Geometrix usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="GEOMETRIX" /><FichaFlotante tema="geometria" alAbrir="usar" /></>;
        if (appData.id === 'CALCULO' || juegoActivo.tipoJuego === 'CALCULO') return <><CalculoMental usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="CALCULO" /><FichaFlotante tema="calculo" alAbrir="usar" /></>;
        if (appData.id === 'DINERO' || juegoActivo.tipoJuego === 'DINERO') return <><CalculoDinero usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="DINERO" /><FichaFlotante tema="dinero" alAbrir="usar" /></>;
        if (appData.id === 'FRACCIONES' || juegoActivo.tipoJuego === 'FRACCIONES') return <><Fracciones usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="FRACCIONES" /><FichaFlotante tema="fracciones" alAbrir="usar" /></>;
        if (appData.id === 'ECUACIONES' || juegoActivo.tipoJuego === 'ECUACIONES') return <><Ecuaciones onExit={handleExitGame} /><BotonCalculadora app="ECUACIONES" /><FichaFlotante tema="ecuaciones" alAbrir="usar" /></>;
        if (appData.id === 'ECUACION_SISTEMAS' || juegoActivo.tipoJuego === 'ECUACION_SISTEMAS') return <><EcuacionSistemas onExit={handleExitGame} /><FichaFlotante tema="sistemas" alAbrir="usar" /></>;
        if (appData.id === 'POTENCIAS_RAICES' || juegoActivo.tipoJuego === 'POTENCIAS_RAICES') return <><PotenciasRaices onExit={handleExitGame} /><BotonCalculadora app="POTENCIAS_RAICES" /><FichaFlotante tema="potencias" alAbrir="usar" /></>;
        if (appData.id === 'FUNCIONES' || juegoActivo.tipoJuego === 'FUNCIONES') return <><Funciones usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="FUNCIONES" /><FichaFlotante tema="funciones" alAbrir="usar" /></>;
        if (appData.id === 'GEOMETRÍA_ANALÍTICA' || juegoActivo.tipoJuego === 'GEOMETRÍA_ANALÍTICA') return <><GeometriaAnalitica usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="GEOMETRÍA_ANALÍTICA" /><FichaFlotante tema="geoAnalitica" alAbrir="usar" /></>;
        if (appData.id === 'POLINOMIOS'  || juegoActivo.tipoJuego === 'POLINOMIOS')  return <><AlgebraApp     usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="POLINOMIOS" /><FichaFlotante tema="polinomios" alAbrir="usar" /></>;
        if (appData.id === 'ESTADISTICA'  || juegoActivo.tipoJuego === 'ESTADISTICA')  return <><EstadisticaApp  usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="ESTADISTICA" /><FichaFlotante tema="estadistica" alAbrir="usar" /></>;
        if (appData.id === 'PROBABILIDAD' || juegoActivo.tipoJuego === 'PROBABILIDAD') return <><SimuladorDados onExit={handleExitGame} /><FichaFlotante tema="probabilidad" alAbrir="usar" /></>;
        if (appData.id === 'RETOS'        || juegoActivo.tipoJuego === 'RETOS')        return <RetosApp usuario={usuario}        onExit={handleExitGame} />;

    }
    // --- NUEVO: ATAJO PARA JUEGOS CON MENÚ PROPIO ---
    if (appData.id === 'WORDLE') return <TextWordleGame usuario={usuario} onExit={onHome} />;
    if (appData.id === 'MATHLE') return <MathWordleGame usuario={usuario} onExit={onHome} />;
    if (appData.id === 'SOPA') return <SopaDeLetrasGame usuario={usuario} onExit={onHome} />;
    if (appData.id === 'AHORCADO') return <Ahorcado usuario={usuario} onExit={onHome} />;
    // --------


    if (appData.id === 'SINTAXIS') return <LenguaApp usuario={usuario} onExit={onHome} />;
if (appData.id === 'LISTENING') return <Listening usuario={usuario} onExit={onHome} />;
    if (appData.id === 'ROBOTICA_BLOQUES') return <ProgramacionRobotica usuario={usuario} onLoginRequest={onLoginRequest} onExit={onHome} />;


if (appData.id === 'PIKATRON_2') return <Plataformas usuario={usuario} onExit={onHome} />;
    // --- NUEVO: USA handleExitGame PARA LOS DE MATES ---
    if (appData.id === 'TRIGONOMETRIA') return <><Trigonometria usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="TRIGONOMETRIA" /><FichaFlotante tema="trigonometria" alAbrir="usar" arriba={120} /></>;
    if (appData.id === 'PAU') return <><PAU onExit={handleExitGame} /><BotonCalculadora app="PAU" /></>;
    if (appData.id === 'DERIVADAS') return <><Derivadas usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="DERIVADAS" /><FichaFlotante tema="derivadas" alAbrir="usar" arriba={120} /></>;
    if (appData.id === 'GEOMETRIX') return <><Geometrix usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="GEOMETRIX" /><FichaFlotante tema="geometria" alAbrir="usar" /></>;
    if (appData.id === 'CALCULO') return <><CalculoMental usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="CALCULO" /><FichaFlotante tema="calculo" alAbrir="usar" /></>;
    if (appData.id === 'DINERO') return <><CalculoDinero usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="DINERO" /><FichaFlotante tema="dinero" alAbrir="usar" /></>;
    if (appData.id === 'FRACCIONES') return <><Fracciones usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="FRACCIONES" /><FichaFlotante tema="fracciones" alAbrir="usar" /></>;
    if (appData.id === 'ECUACIONES') return <><Ecuaciones usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="ECUACIONES" /><FichaFlotante tema="ecuaciones" alAbrir="usar" /></>;
    if (appData.id === 'ECUACION_SISTEMAS') return <><EcuacionSistemas onExit={handleExitGame} /><FichaFlotante tema="sistemas" alAbrir="usar" /></>;
    if (appData.id === 'POTENCIAS_RAICES') return <><PotenciasRaices onExit={handleExitGame} /><BotonCalculadora app="POTENCIAS_RAICES" /><FichaFlotante tema="potencias" alAbrir="usar" /></>;
    if (appData.id === 'CALCULADORA') return <UsoCalculadora onExit={handleExitGame} />;
    if (appData.id === 'PIZARRAS_VERTICALES') return <PizarrasVerticales usuario={usuario} onExit={handleExitGame} />;
    if (appData.id === 'FUNCIONES') return <><Funciones usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="FUNCIONES" /><FichaFlotante tema="funciones" alAbrir="usar" /></>;
    if (appData.id === 'GEOMETRÍA_ANALÍTICA') return <><GeometriaAnalitica usuario={usuario} onExit={handleExitGame} /><BotonCalculadora app="GEOMETRÍA_ANALÍTICA" /><FichaFlotante tema="geoAnalitica" alAbrir="usar" /></>;

    // ------------------------// ------------------------
    // --- CASO ESPECIAL: QUESTION SENDER ---
    // --- CASO ESPECIAL: QUESTION SENDER ---
    if (appData.id === 'QUESTION_SENDER') {
        return <QuestionSenderWrapper onHome={onHome} initialJuegoActivo={juegoActivo} usuario={usuario} />;
    }

    const verMas = async () => {
        const p = paginaRef.current;
        if (!p || cargandoMas) return;
        setCargandoMas(true);
        try {
            const { items, fin } = await p.buscador.siguiente();
            p.profe = [...p.profe, ...p.preparar(items)];
            setResultados([...p.profe, ...p.extras]);
            setHayMas(!fin);
        } catch (e) { console.error(e); }
        setCargandoMas(false);
    };

    const buscarEspecífico = async () => {
        setHayMas(false);
        try {
            const ref = collection(db, 'resources');
            let filtrados = [];

            if (codigo) {
                const q = query(ref, where("accessCode", "==", codigo.toUpperCase().trim()));
                const snap = await getDocs(q);
                if (!snap.empty) {
                    const data = snap.docs[0].data();
                    //const esEsteJuego = data.tipoJuego === appData.id;
                    let esEsteJuego = data.tipoJuego === appData.id;
                    if (appData.id === 'CAZABURBUJAS' || appData.id === 'PIKATRON') {
                        esEsteJuego = (data.tipoJuego === 'CAZABURBUJAS' || data.tipoJuego === 'PIKATRON');
                    }
                    else if (appData.id === 'SOPA' || appData.id === 'WORDLE') {
                        // MAGIA: Sopa y Wordle comparten los mismos recursos
                        esEsteJuego = (data.tipoJuego === 'SOPA' || data.tipoJuego === 'WORDLE');
                    }



                    const esPiLiveAntiguo = appData.id === 'THINKHOOT' && data.tipo === 'PRO' && data.tipoJuego !== 'WORDLE';
                    const deCuatro = appData.id === 'THINKHOOT' && !esEsteJuego && tieneCuatroRespuestas(data);

                    if (deCuatro) {
                        filtrados = [comoPiLive({ ...data, id: snap.docs[0].id })];
                    } else if (esEsteJuego || esPiLiveAntiguo) {
                        filtrados = [{ ...data, id: snap.docs[0].id }];
                    } else {
                        alert("Código no encontrado para este juego.");
                    }
                } else alert("Código no encontrado.");
            } else {
                // De 20 en 20 («Ver más»), en el orden elegido; el filtro es el de siempre
                const pasaFiltros = (r) => {
                  //  const esEsteJuego = r.tipoJuego === appData.id;
                    let esEsteJuego = r.tipoJuego === appData.id;
                    if (appData.id === 'CAZABURBUJAS' || appData.id === 'PIKATRON') {
                        esEsteJuego = (r.tipoJuego === 'CAZABURBUJAS' || r.tipoJuego === 'PIKATRON');
                    }
                    else if (appData.id === 'SOPA' || appData.id === 'WORDLE') {
                        // MAGIA: Sopa y Wordle comparten los mismos recursos
                        // (antes ponía `data`, que aquí no existe: la búsqueda fallaba y no salía ningún recurso)
                        esEsteJuego = (r.tipoJuego === 'SOPA' || r.tipoJuego === 'WORDLE');
                    }



                    const esPiLiveAntiguo = appData.id === 'THINKHOOT' && r.tipo === 'PRO' && r.tipoJuego !== 'WORDLE';
                    const deCuatro = appData.id === 'THINKHOOT' && !esEsteJuego && tieneCuatroRespuestas(r);

                    if (!esEsteJuego && !esPiLiveAntiguo && !deCuatro) return false;
                    if (r.isFinished !== true && r.config?.isFinished !== true) return false;

                    if (filtros.tema && !cleanText(r.temas).includes(cleanText(filtros.tema)) && !cleanText(r.titulo).includes(cleanText(filtros.tema))) return false;
                    if (filtros.ciclo) {
                        const fc = cleanText(filtros.ciclo);
                        const matchC = Array.isArray(r.ciclo) ? r.ciclo.some(c => cleanText(c) === fc) : cleanText(r.ciclo) === fc;
                        if (!matchC) return false;
                    }

                    if (filtros.pais && !cleanText(r.pais).includes(cleanText(filtros.pais))) return false;
                    if (filtros.region && !cleanText(r.region).includes(cleanText(filtros.region))) return false;
                    if (filtros.poblacion && !cleanText(r.poblacion).includes(cleanText(filtros.poblacion))) return false;
                    if (filtros.autor && !cleanText(r.profesorNombre).includes(cleanText(filtros.autor))) return false;

                    return true;
                };
                // En PiLive, los recursos de 4 respuestas de otros juegos se usan como PiLive (copia)
                const preparar = (lista) => (appData.id === 'THINKHOOT' ? lista.map(r => (r.tipoJuego === 'THINKHOOT' || esJuegoEnVivo(r) ? r : comoPiLive(r))) : lista);
                const buscador = crearBuscador({ orden: filtros.orden || 'recientes', filtro: pasaFiltros });
                const { items, fin } = await buscador.siguiente();
                const profe = preparar(items);
                // Recursos PiKT detrás de los de los profesores (siempre al final de la lista)
                filtrados = juegoAdmitePikt(appData.id) ? await conRecursosPikt(profe, appData.id, filtros) : profe;
                paginaRef.current = { buscador, preparar, profe, extras: filtrados.filter(r => !profe.includes(r)) };
                setHayMas(!fin);
            }
            setResultados(filtrados);
        } catch (e) { console.error(e); }
    };
    buscarAlEntrarRef.current = buscarEspecífico;

    const lanzarComoGestor = async (r, hojaForzada = null) => {
        if (!window.confirm("¿Quieres iniciar una sesión en vivo como presentador de este juego?")) return;
        try {
            const sala = Math.floor(100000 + Math.random() * 900000).toString();
            const limitePreguntas = parseInt(r.config?.numPreguntas) || 10;
            let pool = [];
            if (hojaForzada) {
                pool = hojaForzada.preguntas ? [...hojaForzada.preguntas] : [];
            } else if (r.hojas) {
                r.hojas.forEach(h => pool.push(...(h.preguntas || [])));
            }
            if (r.config?.aleatorio !== false) pool.sort(() => Math.random() - 0.5);

            const pFin = pool.slice(0, limitePreguntas).map(p => {
                // Protegemos los juegos PRO y OLYMPIC para que no destruya el tipo de pregunta
                // Añadimos también tipoJuego por si creaste el recurso antes de la actualización
                if (r.tipo !== 'PRO' && r.tipo !== 'OLYMPIC' && r.tipoJuego !== 'OLYMPICLIVE') {
                    return { ...p, q: p.pregunta, a: p.correcta || p.respuesta, tipo: (p.incorrectas?.length > 0) ? 'MULTIPLE' : 'SIMPLE', opcionesFijas: (p.incorrectas?.length > 0) ? [p.correcta || p.respuesta, ...p.incorrectas].sort(() => Math.random() - 0.5) : [] };
                }
                return p;
            });

            await setDoc(doc(db, "live_games", sala), {
                hostId: "host_invitado_" + Date.now(),
                recursoId: r.id || 'temp_id',
                recursoTitulo: r.titulo,
                hojaNombre: hojaForzada ? (hojaForzada.nombreHoja || hojaForzada.nombre || '') : '',
                profesorNombre: "Profe Invitado",
                config: r.config || {},
                preguntas: pFin,
                estado: 'LOBBY',
                indicePregunta: 0,
                jugadores: {},
                respuestasRonda: {},
                timestamp: new Date(),
                tipoJuego: r.tipoJuego
            });

            setHostRoomCode(sala);
            setHostConOperaciones(tieneOperaciones(r) || r.tipoJuego === 'MATHLIVE');
            setLiveModeHost(true);
        } catch (error) { console.error(error); alert("Error al crear la sala."); }
    };

    const procesarClickTarjeta = (r) => {
        contarJugada(r); // ranking «🔥 Más jugados» (una vez por recurso y sesión)
        if (appData.isLive) {
            if (appData.id === 'THINKHOOT') {
                setEligiendoModoPiLive(r);
            }
            // Si el recurso tiene múltiples hojas, mostrar selector primero
            else if (r.hojas && r.hojas.length > 1) {
                setSelectorHojaRecurso(r);
            } else {
                lanzarComoGestor(r);
            }
        } else if (r.tipoJuego === 'CAZABURBUJAS' || r.tipoJuego === 'WORDLE' || r.tipoJuego === 'SOPA') setRecursoParaElegir(r);
        else if (r.tipoJuego === 'ETIQUETAS') setJuegoActivo(r);
        else setJuegoActivo(r);
    };

    // --- RENDERIZADO PANTALLA COMPLETA ---
    // En móviles al usar position:fixed u ocupar 100vh se verá a pantalla completa
    if (liveModeHost && hostRoomCode) {
        if (hostConOperaciones) return <MathLive isHost={true} codigoSala={hostRoomCode} usuario={{ uid: "host", displayName: "Profe" }} onExit={() => setLiveModeHost(false)} />;
        return <ThinkHootGame isHost={true} codigoSala={hostRoomCode} usuario={{ uid: "host", displayName: "Profe" }} onExit={() => setLiveModeHost(false)} />;
    }

    if (liveModeAlumno) {
        // Usamos la verdad absoluta de la base de datos, o el de la app si no está
        const tipoFinal = (typeof joinLiveTipoJuego !== 'undefined' && joinLiveTipoJuego) ? joinLiveTipoJuego : (typeof appData !== 'undefined' ? appData.id : '');

        if (tipoFinal === 'DINAMICA_SEMAFORO') return <Suspense fallback={null}><SemaforoAlumno codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} /></Suspense>;
        if (tipoFinal === 'OLYMPICLIVE') return <OlympicLive isHost={false} codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} />;
        if (tipoFinal === 'MATHLIVE' || isMathLiveAlumno) return <MathLive isHost={false} codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} />;

        return <ThinkHootGame isHost={false} codigoSala={typeof joinCode !== 'undefined' ? joinCode : joinLiveCode} usuario={{ displayName: typeof joinName !== 'undefined' ? joinName : joinLiveName, email: null }} onExit={() => setLiveModeAlumno(false)} />;
    }

    if (juegoActivo) {
        if (appData.id === 'PIKATRON' || juegoActivo.modoEspecial === 'PIKATRON') return <><ConAvisoEncaje recurso={juegoActivo} juego="PIKATRON" onCancelar={() => setJuegoActivo(null)}>{(rc) => <PikatronRun recurso={rc} onExit={() => setJuegoActivo(null)} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo} /></>;
        if (appData.id === 'RULETA') return <><ConAvisoEncaje recurso={juegoActivo} juego="RULETA" onCancelar={() => setJuegoActivo(null)}>{(rc) => <RuletaGame recurso={rc} usuario={usuario} alTerminar={() => setJuegoActivo(null)} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo} /></>;
        // --- AÑADIDO: Distinguir Wordle y Sopa ---
        if (appData.id === 'WORDLE' || juegoActivo.modoEspecial === 'WORDLE' || (juegoActivo.tipoJuego === 'WORDLE' && !juegoActivo.modoEspecial)) return <><TextWordleGame recurso={juegoActivo} usuario={usuario} onExit={() => setJuegoActivo(null)} /><FichaFlotante recurso={juegoActivo} /></>;
        if (appData.id === 'SOPA' || juegoActivo.modoEspecial === 'SOPA' || (juegoActivo.tipoJuego === 'SOPA' && !juegoActivo.modoEspecial)) return <><SopaDeLetrasGame recurso={juegoActivo} usuario={usuario} onExit={() => setJuegoActivo(null)} /><FichaFlotante recurso={juegoActivo} /></>;
        if (appData.id === 'AHORCADO' || juegoActivo.modoEspecial === 'AHORCADO' || juegoActivo.tipoJuego === 'AHORCADO') return <><Ahorcado recurso={juegoActivo} usuario={usuario} onExit={() => setJuegoActivo(null)} /><FichaFlotante recurso={juegoActivo} /></>;
        if (appData.id === 'ETIQUETAS' || juegoActivo.tipoJuego === 'ETIQUETAS')     return <EtiquetaMe recurso={juegoActivo} onExit={() => setJuegoActivo(null)} />;
        if (juegoActivo.modoEspecial === 'PILIVE_MANDOS') return <Suspense fallback={null}><QuizMandos recursoInicial={juegoActivo} onExit={() => setJuegoActivo(null)} /></Suspense>;
        if (juegoActivo.modoEspecial === 'PILIVE_TARJETAS') return <Suspense fallback={null}><QuizTarjetas recurso={juegoActivo} onExit={() => setJuegoActivo(null)} /></Suspense>;
        if (juegoActivo.modoEspecial === 'PILIVE_SOLO') return <><ConAvisoEncaje recurso={juegoActivo} juego="PILIVE_SOLO" onCancelar={() => setJuegoActivo(null)}>{(rc) => <PiLiveSolo recurso={rc} usuario={usuario} alTerminar={() => setJuegoActivo(null)} />}</ConAvisoEncaje><FichaFlotante recurso={juegoActivo} /></>;
        return <><GamePlayer recurso={juegoActivo} usuario={usuario} alTerminar={() => setJuegoActivo(null)} /><FichaFlotante recurso={juegoActivo} /></>;
    }

    return (
        <div style={{ width: '100%', minHeight: '100vh', background: '#f0f2f5', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>

            {/* MODAL ELEGIR MODO PILIVE: PRESENTAR vs JUGAR SOLO */}
            {eligiendoModoPiLive && (
                <ModalEligeModoPiLive
                    recurso={eligiendoModoPiLive}
                    onPresentar={() => {
                        const r = eligiendoModoPiLive;
                        setEligiendoModoPiLive(null);
                        if (r.hojas && r.hojas.length > 1) setSelectorHojaRecurso(r);
                        else lanzarComoGestor(r);
                    }}
                    onJugarSolo={() => { setConfigSoloPiLive(recursoConOperaciones(eligiendoModoPiLive)); setEligiendoModoPiLive(null); }}
                    onTarjetas={() => { const r = recursoConOperaciones(eligiendoModoPiLive); setEligiendoModoPiLive(null); setJuegoActivo({ ...r, modoEspecial: 'PILIVE_TARJETAS' }); }}
                    onMandos={() => { const r = recursoConOperaciones(eligiendoModoPiLive); setEligiendoModoPiLive(null); setJuegoActivo({ ...r, modoEspecial: 'PILIVE_MANDOS' }); }}
                    onClose={() => setEligiendoModoPiLive(null)}
                />
            )}

            {/* MODAL CONFIGURAR PARTIDA INDIVIDUAL PILIVE */}
            {configSoloPiLive && (
                <ModalConfigSoloPiLive
                    recurso={configSoloPiLive}
                    onStart={(pool, hojaNombreSeleccionada) => {
                        setJuegoActivo({ ...configSoloPiLive, preguntas: pool, hojas: undefined, hojaNombreSeleccionada, modoEspecial: 'PILIVE_SOLO' });
                        setConfigSoloPiLive(null);
                    }}
                    onClose={() => setConfigSoloPiLive(null)}
                />
            )}

            {/* MODAL SELECTOR DE HOJA */}
            {selectorHojaRecurso && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 5000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <div style={{ background: 'white', padding: '30px', borderRadius: '20px', textAlign: 'center', maxWidth: '440px', width: '90%' }}>
                        <h2 style={{ color: '#2c3e50', margin: '0 0 8px 0' }}>📋 Elige una hoja</h2>
                        <p style={{ color: '#7f8c8d', fontSize: '0.9rem', margin: '0 0 20px 0' }}>
                            <strong>{selectorHojaRecurso.titulo}</strong> tiene {selectorHojaRecurso.hojas.length} hojas.
                            Selecciona cuál quieres presentar o lanza todas.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: 300, overflowY: 'auto', marginBottom: 16 }}>
                            {selectorHojaRecurso.hojas.map((h, i) => (
                                <button key={i}
                                    onClick={() => { lanzarComoGestor(selectorHojaRecurso, h); setSelectorHojaRecurso(null); }}
                                    style={{ padding: '12px 16px', background: appData.color, color: 'white', border: 'none', borderRadius: '10px', fontSize: '1rem', cursor: 'pointer', fontWeight: 'bold', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>📄 {h.nombreHoja || h.nombre || `Hoja ${i + 1}`}</span>
                                    <span style={{ opacity: 0.75, fontSize: '0.8rem' }}>{h.preguntas?.length || 0} preguntas</span>
                                </button>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button onClick={() => { lanzarComoGestor(selectorHojaRecurso, null); setSelectorHojaRecurso(null); }}
                                style={{ flex: 1, padding: '11px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>
                                🔀 Todas las hojas
                            </button>
                            <button onClick={() => setSelectorHojaRecurso(null)}
                                style={{ padding: '11px 16px', background: '#eee', border: 'none', borderRadius: '10px', cursor: 'pointer', color: '#555' }}>
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL ELEGIR MODO BURBUJAS/PIKATRON */}
            {recursoParaElegir && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 5000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <div style={{ background: 'white', padding: '30px', borderRadius: '20px', textAlign: 'center', maxWidth: '400px', width: '90%' }}>
                        <h2 style={{ color: '#2c3e50', margin: '0 0 20px 0' }}>🚀 ¡Elige tu aventura!</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {(recursoParaElegir.tipoJuego === 'CAZABURBUJAS' || recursoParaElegir.tipoJuego === 'PIKATRON') ? (
                                <>
                                    <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'CAZABURBUJAS' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#E91E63', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🔵 Cazaburbujas Clásico</button>
                                    <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'PIKATRON' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#2196F3', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>⚡ Pikatron Run (Runner)</button>
                                    <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'PLATAFORMAS' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#8e44ad', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🕹️ Plataformas</button>
                                </>
                            ) : (
                                    <>
                                        {/* OPCIONES DE WORDLE Y SOPA */}
                                        <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'WORDLE' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🟩 Wordle Clásico</button>
                                        <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'SOPA' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#FF9800', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🔍 Sopa de Letras</button>
                                        <button onClick={() => { setJuegoActivo({ ...recursoParaElegir, modoEspecial: 'AHORCADO' }); setRecursoParaElegir(null); }} style={{ padding: '15px', background: '#6d28d9', color: 'white', border: 'none', borderRadius: '10px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>🪢 Ahorcado</button>
                                    </>
                                )}
                            <button onClick={() => setRecursoParaElegir(null)} style={{ marginTop: '10px', background: 'transparent', border: 'none', color: '#999', cursor: 'pointer' }}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ width: '100%', maxWidth: '900px', background: `color-mix(in srgb, ${appData.color}, white 60%)`, minHeight: '100vh', padding: '20px', boxShadow: '0 0 20px rgba(0,0,0,0.1)' }}>
                <button onClick={onHome} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'black', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px', fontWeight: 'bold' }}>
                    <Home size={20} /> Volver al Inicio
                </button>

                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ width: '80px', height: '80px', margin: '0 auto', background: 'transparent', borderRadius: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>
                        <img src={appData.img} alt={appData.name} style={{ width: '100px', borderRadius:'15px' }} onError={(e) => e.target.style.display = 'none'} />
                    </div>
                    <h1 style={{ color: appData.color, margin: '15px 0 5px 0', fontSize: '2.5rem' }}>{appData.name}</h1>
                    <p style={{ color: appData.color, fontStyle: 'italic', fontSize: '1.1rem', marginBottom: '20px' }}>{t(appData.desc)}</p>

                    {/* CONTENEDOR DE BOTONES */}
                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>

                        {/* BOTÓN EXCLUSIVO PARA JUGAR DIRECTO CON IA */}
                        {(appData.id === 'SINTAXIS' || appData.id === 'GEOMETRIX'|| appData.id === 'LISTENING') && (
                            <button
                                onClick={() => setJuegoActivo({ tipoJuego: appData.id, isIA: true })}
                                style={{
                                    background: 'white',
                                    color: appData.color,
                                    padding: '12px 30px',
                                    border: `2px solid white`,
                                    borderRadius: '30px',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    fontSize: '1.1rem',
                                    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                                    transition: 'all 0.2s',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '10px'
                                }}
                            >
                                {appData.id === 'SINTAXIS' ? '🤖 Jugar Directamente (IA)' : '📐 Jugar Modo Aleatorio'}
                            </button>
                        )}

                        <button
                            onClick={() => onLoginRequest && onLoginRequest()}
                            style={{
                                background: appData.color,
                                color: 'white',
                                padding: '12px 30px',
                                border: `2px solid ${appData.color}`,
                                borderRadius: '30px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                fontSize: '1.1rem',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                                transition: 'all 0.2s',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}
                        >
                            🚀 Únete para crear
                        </button>
                    </div>



                </div>

                {appData.id === 'THINKHOOT' && <FormasJugarPiLive color={appData.color} onImprimir={(tipo) => setVerImprimirTarjetas(tipo)} onBuscar={() => setTab('SEARCH')} onCalculo={() => setVerCalculo(true)} />}
                {verCalculo && <Suspense fallback={null}><ModalCalculoPiLive t={t} color={appData.color} onClose={() => setVerCalculo(false)} onJugar={(r) => { setVerCalculo(false); setEligiendoModoPiLive(r); }} /></Suspense>}
                {verImprimirTarjetas && <Suspense fallback={null}><ImprimirTarjetas tipoInicial={verImprimirTarjetas} onClose={() => setVerImprimirTarjetas(false)} /></Suspense>}

                {appData.isLive && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
                        <button onClick={() => setTab('LIVE')} style={{ padding: '10px 20px', border: 'none', borderRadius: '20px', background: tab === 'LIVE' ? appData.color : '#eee', color: tab === 'LIVE' ? 'white' : '#555', fontWeight: 'bold', cursor: 'pointer' }}>📡 Unirse en Vivo</button>
                        <button onClick={() => setTab('SEARCH')} style={{ padding: '10px 20px', border: 'none', borderRadius: '20px', background: tab === 'SEARCH' ? appData.color : '#eee', color: tab === 'SEARCH' ? 'white' : '#555', fontWeight: 'bold', cursor: 'pointer' }}>🔍 Buscar Juegos para Presentar</button>
                    </div>
                )}

                {tab === 'LIVE' && appData.isLive && (
                    <div style={{ background: '#f9f9f9', padding: '40px', borderRadius: '15px', textAlign: 'center', border: `2px solid ${appData.color}` }}>
                        <h3>Introduce el código de la sala</h3>
                        <input placeholder="Código de 6 números" value={joinCode} onChange={e => setJoinCode(e.target.value)} style={{ ...styles.input, width: '250px', display: 'block', margin: '15px auto', textAlign: 'center', fontSize: '1.5rem', letterSpacing: '2px' }} maxLength={6} />
                        <input placeholder="Tu Nombre" value={joinName} onChange={e => setJoinName(e.target.value)} style={{ ...styles.input, width: '250px', display: 'block', margin: '10px auto', textAlign: 'center', fontSize: '1.2rem' }} />

                        <button  disabled={entrando}
            onClick={async () => {
        if (joinCode.length === 6 && joinName) {
            const vNombre = validarNombre(joinName);
            if (!vNombre.ok) { alert(vNombre.mensaje); return; }
            setEntrando(true);
            const salaSnap = await getDoc(doc(db, "live_games", joinCode.toUpperCase().trim()));
            if (salaSnap.exists()) {
                setJoinLiveTipoJuego(salaSnap.data().tipoJuego || '');
                setLiveModeAlumno(true);
            } else {
                alert("Código incorrecto o sala no iniciada.");
                setEntrando(false);
            }
        } else alert("Introduce código y nombre.");
    }}
>
    {entrando ? 'Conectando...' : 'ENTRAR AL JUEGO'}
</button>
                    </div>
                )}

                {tab === 'SEARCH' && (
                    <div style={{ background: '#f5f5f5', padding: '30px', borderRadius: '15px' }}>
                        <BuscarFichaCodigo style={{ marginBottom: 15 }} />
                        <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                            <input placeholder="Tema o Título..." value={filtros.tema} onChange={e => setFiltros({ ...filtros, tema: e.target.value })} style={styles.input} />
                            <select value={filtros.ciclo} onChange={e => setFiltros({ ...filtros, ciclo: e.target.value })} style={styles.input}>
                                <option value="">Cualquier Ciclo</option>
                                <option value="Infantil">Primaria</option>
                                <option value="Primaria">Primaria</option>
                                <option value="Secundaria">Secundaria</option>
                                <option value="Bachillerato">Bachillerato</option>
                                <option value="FP">FP</option>
                                <option value="Otros">Otros</option>
                            </select>
                            <select value={filtros.orden || 'recientes'} onChange={e => setFiltros({ ...filtros, orden: e.target.value })} style={styles.input} title="Ordenar los resultados">
                                {Object.entries(ORDENES).map(([k, o]) => <option key={k} value={k}>{o.texto}</option>)}
                            </select>
                        </div>

                        <div style={{ textAlign: 'right', marginTop: '10px' }}>
                            <button onClick={() => setMostrarMasFiltros(!mostrarMasFiltros)} style={{ background: 'none', border: 'none', color: appData.color, fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5px', width: '100%', fontSize: '0.9rem' }}>
                                {mostrarMasFiltros ? <ChevronUp size={16} /> : <ChevronDown size={16} />} {mostrarMasFiltros ? 'Menos filtros' : 'Búsqueda avanzada y Código'}
                            </button>
                        </div>

                        {mostrarMasFiltros && (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginTop: '15px', padding: '15px', background: '#ebebeb', borderRadius: '10px' }}>
                                <input style={styles.input} placeholder="CÓDIGO (4 o 5 letras)" value={codigo} onChange={e => setCodigo(e.target.value)} />
                                <input style={styles.input} placeholder="País" value={filtros.pais} onChange={e => setFiltros({ ...filtros, pais: e.target.value })} />
                                <input style={styles.input} placeholder="Región" value={filtros.region} onChange={e => setFiltros({ ...filtros, region: e.target.value })} />
                                <input style={styles.input} placeholder="Autor" value={filtros.autor} onChange={e => setFiltros({ ...filtros, autor: e.target.value })} />
                            </div>
                        )}

                        <button onClick={buscarEspecífico} style={{ background: appData.color, color: 'white', padding: '15px', width: '100%', border: 'none', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1.1rem', marginTop: '20px' }}>Buscar en {appData.name}</button>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '15px', marginTop: '25px' }}>
                            {resultados.map(r => <ResourceCard key={r.id} r={r} onClick={() => procesarClickTarjeta(r)} />)}
                        </div>
                        {hayMas && (
                            <div style={{ textAlign: 'center', marginTop: 18 }}>
                                <button onClick={verMas} disabled={cargandoMas} style={{ background: 'white', color: appData.color, border: `2px solid ${appData.color}`, padding: '11px 26px', borderRadius: 10, fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' }}>
                                    {cargandoMas ? 'Cargando…' : '⬇️ Ver más'}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* ========================================= */}
                {/* FOOTER DE LICENCIA (PANTALLA PRINCIPAL) */}
                {/* ========================================= */}
                <div style={{ textAlign: 'center', padding: '20px', marginTop: '40px', fontSize: '0.85rem', color: '#666', borderTop: '1px solid rgba(0,0,0,0.1)' }}>
                    <a href="https://github.com/goladen/educando" target="_blank" rel="noopener noreferrer" style={{ color: '#2c3e50', fontWeight: 'bold', textDecoration: 'none' }}>Pikt.es</a>
                    {' '}© 2025 by{' '}
                    <a href="https://pikt.es" target="_blank" rel="noopener noreferrer" style={{ color: '#2c3e50', textDecoration: 'none' }}>Pikt</a>
                    {' '}is licensed under{' '}
                    <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noopener noreferrer" style={{ color: '#2c3e50', textDecoration: 'underline' }}>Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International</a>
                    <span style={{ display: 'inline-flex', alignItems: 'center', marginLeft: '8px', gap: '3px', verticalAlign: 'middle', filter: 'invert(1)' /* Pone los iconos blancos */ }}>
                        <img src="https://mirrors.creativecommons.org/presskit/icons/cc.svg" alt="CC" style={{ width: '1.2em', height: '1.2em' }} />
                        <img src="https://mirrors.creativecommons.org/presskit/icons/by.svg" alt="BY" style={{ width: '1.2em', height: '1.2em' }} />
                        <img src="https://mirrors.creativecommons.org/presskit/icons/nc.svg" alt="NC" style={{ width: '1.2em', height: '1.2em' }} />
                        <img src="https://mirrors.creativecommons.org/presskit/icons/nd.svg" alt="ND" style={{ width: '1.2em', height: '1.2em' }} />
                    </span>
                </div>

            </div>
    
        
            </div>
        


    );



}

// ─── Entrada directa a sesión en vivo vía QR / enlace (?live=CODIGO) ────────
function UnirseLiveQRModal({ codigo, usuario, onClose, onEntrar }) {
    const [nombre, setNombre] = useState(usuario?.displayName || '');
    const [sala, setSala] = useState(null);
    const [estado, setEstado] = useState('CARGANDO'); // CARGANDO | LISTA | ERROR
    const [entrando, setEntrando] = useState(false);

    useEffect(() => {
        let vivo = true;
        getDoc(doc(db, 'live_games', codigo)).then(snap => {
            if (!vivo) return;
            if (!snap.exists()) { setEstado('ERROR'); return; }
            setSala(snap.data());
            setEstado('LISTA');
        }).catch(() => { if (vivo) setEstado('ERROR'); });
        return () => { vivo = false; };
    }, [codigo]);

    const [errorNombre, setErrorNombre] = useState('');
    const entrar = () => {
        if (!nombre.trim()) return alert('Escribe tu nombre para entrar.');
        const v = validarNombre(nombre);
        if (!v.ok) { setErrorNombre(v.mensaje); return; }
        setEntrando(true);
        onEntrar(codigo, nombre.trim(), sala);
    };

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 12000, background: 'rgba(8,12,24,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backdropFilter: 'blur(4px)' }}>
            <div style={{ background: 'white', borderRadius: 22, padding: '26px 24px', maxWidth: 420, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.45)' }}>
                {estado === 'CARGANDO' && <div style={{ color: '#475569', fontWeight: 700 }}>Buscando la sala {codigo}…</div>}

                {estado === 'ERROR' && (
                    <>
                        <div style={{ fontSize: '2.4rem', marginBottom: 8 }}>😕</div>
                        <div style={{ fontWeight: 800, color: '#1e293b', marginBottom: 6 }}>No existe una sesión en vivo con el código {codigo}</div>
                        <div style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: 18 }}>Puede que el profesor aún no la haya creado o que ya haya terminado.</div>
                        <button onClick={onClose} style={{ padding: '11px 22px', borderRadius: 12, border: 'none', background: '#3498db', color: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Ir al inicio</button>
                    </>
                )}

                {estado === 'LISTA' && (
                    <>
                        <div style={{ fontSize: '2.4rem', marginBottom: 6 }}>🎮</div>
                        <div style={{ fontWeight: 900, color: '#1e293b', fontSize: '1.15rem' }}>{sala?.recursoTitulo || 'Sesión en vivo'}</div>
                        <div style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 700, letterSpacing: 2, margin: '6px 0 18px' }}>SALA {codigo}</div>
                        <input autoFocus value={nombre} onChange={e => { setNombre(e.target.value); setErrorNombre(''); }}
                            onKeyDown={e => { if (e.key === 'Enter') entrar(); }}
                            placeholder="Tu nombre"
                            style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: `2px solid ${errorNombre ? '#e74c3c' : '#e2e8f0'}`, fontSize: '1.05rem', textAlign: 'center', fontFamily: 'inherit', boxSizing: 'border-box' }} />
                        {errorNombre && <div style={{ color: '#e74c3c', fontSize: '0.85rem', fontWeight: 700, marginTop: 8 }}>⚠ {errorNombre}</div>}
                        <button onClick={entrar} disabled={entrando}
                            style={{ width: '100%', marginTop: 12, padding: '13px', borderRadius: 12, border: 'none', background: entrando ? '#95a5a6' : 'linear-gradient(135deg,#3498db,#2980b9)', color: 'white', fontWeight: 800, fontSize: '1rem', cursor: entrando ? 'default' : 'pointer', fontFamily: 'inherit' }}>
                            {entrando ? 'Entrando…' : 'ENTRAR AL JUEGO'}
                        </button>
                        <button onClick={onClose} style={{ marginTop: 10, background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'inherit' }}>Cancelar</button>
                    </>
                )}
            </div>
        </div>
    );
}

// ─── PictoTabú Modal (crear/unirse) ─────────────────────────────────────────
function PictoTabuModal({ usuario, onClose, onEnterRoom, initialCode = '' }) {
    const [tab, setTab] = useState(initialCode ? 'UNIRSE' : 'CREAR');
    const [nombre, setNombre] = useState(usuario?.displayName || '');
    const [modo, setModo] = useState('MIXTO');
    const [tiempo, setTiempo] = useState(60);
    const [sinProfesor, setSinProfesor] = useState(true);
    const [creando, setCreando] = useState(false);
    const [salaCreada, setSalaCreada] = useState(null);
    const [joinCode, setJoinCode] = useState(initialCode);
    const [joinName, setJoinName] = useState(usuario?.displayName || '');
    const [joining, setJoining] = useState(false);
    // hostId fijo para esta sesión — se usará para identificar al creador como admin
    const [categoria, setCategoria] = useState('TODAS');
    const [hostId] = useState(() => usuario?.uid || ('h_' + Math.random().toString(36).substring(2, 11)));

    const CATS = [
        { id: 'TODAS',       label: '🌐 Todas' },
        { id: 'GENERAL',     label: '🎯 General' },
        { id: 'MATEMATICAS', label: '📐 Mates' },
        { id: 'LENGUA',      label: '📝 Lengua' },
        { id: 'HISTORIA',    label: '🏛️ Historia' },
        { id: 'DEPORTE',     label: '⚽ Deporte' },
        { id: 'ARTE_MUSICA', label: '🎨 Arte' },
        { id: 'GEOGRAFIA',   label: '🌍 Geografía' },
        { id: 'TECNOLOGIA',  label: '💻 Tecnología' },
    ];

    const crearSala = async () => {
        if (sinProfesor && !nombre.trim()) return alert('Introduce tu nombre.');
        setCreando(true);
        try {
            const sala = Math.floor(100000 + Math.random() * 900000).toString();
            await setDoc(doc(db, 'live_games', sala), {
                hostId,
                estado: 'LOBBY',
                jugadores: {},
                mensajes: {},
                config: { tiempoRonda: tiempo, categoria },
                tipoJuego: 'EAE',
                modoJuego: modo,
                sinProfesor,
                anfitrionesUsados: [],
                palabrasUsadas: [],
                rondaActual: 0,
                timestamp: new Date(),
            });
            setSalaCreada(sala);
        } catch (e) { alert('Error: ' + e.message); }
        setCreando(false);
    };

    const entrarASalaCreada = () => {
        onEnterRoom(salaCreada, nombre.trim() || (usuario?.displayName || 'Anfitrión'), hostId);
    };

    const unirseSala = async () => {
        const code = joinCode.trim().toUpperCase();
        if (!code || !joinName.trim()) return alert('Introduce código y nombre.');
        const vNombre = validarNombre(joinName);
        if (!vNombre.ok) return alert(vNombre.mensaje);
        setJoining(true);
        try {
            const snap = await getDoc(doc(db, 'live_games', code));
            if (!snap.exists()) { alert('Sala no encontrada.'); setJoining(false); return; }
            onEnterRoom(code, joinName.trim());
        } catch (e) { alert('Error: ' + e.message); }
        setJoining(false);
    };

    const roomUrl = salaCreada ? `${window.location.origin}?sala=${salaCreada}` : '';
    const qrUrl   = salaCreada
        ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(roomUrl)}&bgcolor=ffffff&color=1a1a2e&margin=6`
        : '';

    const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 9998, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 };
    const box     = { background: '#1a1a2e', borderRadius: 20, padding: 28, width: '100%', maxWidth: 440, color: 'white', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', position: 'relative', maxHeight: '90vh', overflowY: 'auto' };
    const tabBtn  = (t) => ({ flex: 1, padding: '10px', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: '1rem', background: tab === t ? '#e67e22' : 'rgba(255,255,255,0.1)', color: 'white', transition: 'all 0.2s' });
    const inp     = { width: '100%', padding: '12px 14px', borderRadius: 10, border: '2px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '1rem', boxSizing: 'border-box', outline: 'none' };
    const label   = { color: '#bdc3c7', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, display: 'block' };
    const btn     = (bg) => ({ width: '100%', padding: '13px', border: 'none', borderRadius: 12, background: bg, color: 'white', fontWeight: 700, fontSize: '1.05rem', cursor: 'pointer', marginTop: 12 });

    return (
        <div style={overlay} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div style={box}>
                <button onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontWeight: 700, fontSize: '1rem' }}>✕</button>

                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                    <div style={{ fontSize: '2.5rem' }}>🎨✍️</div>
                    <h2 style={{ margin: '8px 0 4px', fontFamily: 'Righteous, sans-serif', color: '#e67e22', fontSize: '1.6rem' }}>PictoTabú</h2>
                    <p style={{ color: '#95a5a6', margin: 0, fontSize: '0.88rem' }}>Pictionary + Tabú Multijugador</p>
                </div>

                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                    <button style={tabBtn('CREAR')} onClick={() => setTab('CREAR')}>➕ Crear Sala</button>
                    <button style={tabBtn('UNIRSE')} onClick={() => setTab('UNIRSE')}>🚪 Unirse</button>
                </div>

                {/* ── TAB CREAR ── */}
                {tab === 'CREAR' && !salaCreada && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div>
                            <label style={label}>Tu nombre</label>
                            <input style={inp} value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre (aparecerá en el juego)" />
                        </div>
                        <div>
                            <label style={label}>Modo de juego</label>
                            <div style={{ display: 'flex', gap: 8 }}>
                                {[['MIXTO','🎲 Mixto'],['DIBUJAR','🎨 Solo Dibujo'],['DESCRIBIR','✍️ Solo Tabú']].map(([v,lbl]) => (
                                    <button key={v} onClick={() => setModo(v)} style={{ flex: 1, padding: '9px 4px', border: `2px solid ${modo === v ? '#e67e22' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, background: modo === v ? 'rgba(230,126,34,0.2)' : 'rgba(255,255,255,0.05)', color: modo === v ? '#e67e22' : '#ccc', cursor: 'pointer', fontWeight: 700, fontSize: '0.78rem' }}>{lbl}</button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label style={label}>Tiempo por turno</label>
                            <div style={{ display: 'flex', gap: 8 }}>
                                {[45,60,90,120].map(t => (
                                    <button key={t} onClick={() => setTiempo(t)} style={{ flex: 1, padding: '9px 4px', border: `2px solid ${tiempo === t ? '#3498db' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, background: tiempo === t ? 'rgba(52,152,219,0.2)' : 'rgba(255,255,255,0.05)', color: tiempo === t ? '#3498db' : '#ccc', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>{t}s</button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label style={label}>Categoría de palabras</label>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {CATS.map(c => (
                                    <button key={c.id} onClick={() => setCategoria(c.id)}
                                        style={{ padding: '7px 10px', border: `2px solid ${categoria === c.id ? '#2ecc71' : 'rgba(255,255,255,0.15)'}`, borderRadius: 10, background: categoria === c.id ? 'rgba(46,204,113,0.2)' : 'rgba(255,255,255,0.05)', color: categoria === c.id ? '#2ecc71' : '#ccc', cursor: 'pointer', fontWeight: 700, fontSize: '0.72rem' }}>
                                        {c.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: '12px 14px' }}>
                            <input type="checkbox" id="sinProf" checked={sinProfesor} onChange={e => setSinProfesor(e.target.checked)} style={{ width: 18, height: 18, cursor: 'pointer' }} />
                            <label htmlFor="sinProf" style={{ cursor: 'pointer', color: 'white' }}>
                                <strong>Modo sin profesor</strong>
                                <div style={{ color: '#95a5a6', fontSize: '0.78rem', marginTop: 2 }}>El creador gestiona las rondas</div>
                            </label>
                        </div>
                        <button style={btn('#e67e22')} onClick={crearSala} disabled={creando}>
                            {creando ? '⏳ Creando...' : '🚀 Crear Sala'}
                        </button>
                    </div>
                )}

                {/* ── SALA CREADA ── */}
                {tab === 'CREAR' && salaCreada && (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                        <div style={{ background: 'rgba(230,126,34,0.15)', border: '2px solid #e67e22', borderRadius: 16, padding: '16px 24px', textAlign: 'center', width: '100%' }}>
                            <div style={{ color: '#95a5a6', fontSize: '0.78rem', letterSpacing: 2, marginBottom: 4 }}>CÓDIGO DE SALA</div>
                            <div style={{ fontFamily: 'Righteous, sans-serif', fontSize: '3.5rem', color: '#e67e22', letterSpacing: 6 }}>{salaCreada}</div>
                        </div>
                        <div style={{ background: 'white', padding: 8, borderRadius: 12 }}>
                            <img src={qrUrl} alt="QR" style={{ width: 160, height: 160, display: 'block' }} />
                        </div>
                        <p style={{ color: '#bdc3c7', fontSize: '0.83rem', textAlign: 'center', margin: 0 }}>
                            Comparte el código o QR con los jugadores.<br />URL: <code style={{ color: '#f1c40f', fontSize: '0.75rem' }}>{roomUrl}</code>
                        </p>
                        {sinProfesor && (
                            <button style={btn('#2ecc71')} onClick={entrarASalaCreada}>
                                🎮 Entrar a jugar
                            </button>
                        )}
                        {!sinProfesor && (
                            <p style={{ color: '#95a5a6', fontSize: '0.82rem', textAlign: 'center', marginTop: 4 }}>
                                Muestra este código desde el dashboard de profesor para gestionar la partida.
                            </p>
                        )}
                        <button style={{ ...btn('rgba(255,255,255,0.1)'), marginTop: 0, border: '1px solid rgba(255,255,255,0.2)' }} onClick={() => setSalaCreada(null)}>
                            ← Crear otra sala
                        </button>
                    </div>
                )}

                {/* ── TAB UNIRSE ── */}
                {tab === 'UNIRSE' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div>
                            <label style={label}>Tu nombre</label>
                            <input style={inp} value={joinName} onChange={e => setJoinName(e.target.value)} placeholder="Tu nombre en el juego" />
                        </div>
                        <div>
                            <label style={label}>Código de sala (6 dígitos)</label>
                            <input style={{ ...inp, textAlign: 'center', fontSize: '1.8rem', letterSpacing: 6, fontFamily: 'Righteous, sans-serif' }} value={joinCode} onChange={e => setJoinCode(e.target.value.replace(/\D/g,'').substring(0,6))} placeholder="000000" maxLength={6} />
                        </div>
                        <button style={btn('#3498db')} onClick={unirseSala} disabled={joining || joinCode.length < 6 || !joinName.trim()}>
                            {joining ? '⏳ Conectando...' : '🚪 Entrar a la Sala'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

const styles = {
    input: { padding: '12px',width:'100%', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', flex: 1, fontSize: '0.95rem' }
};
// Todos los juegos se cargan con lazy() (antes se descargaban enteros en la primera visita):
// límites de Suspense propios para que al abrir un juego solo se vea el indicador de carga aquí.
export default function LandingGames(props) {
    return <Suspense fallback={<CargandoChunk />}><LandingGamesInterno {...props} /></Suspense>;
}
export const SpecificGamePage = (props) => (
    <Suspense fallback={<CargandoChunk />}><SpecificGamePageInterno {...props} /></Suspense>
);
