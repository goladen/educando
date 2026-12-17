import React, { useState, useEffect, useCallback, useRef } from 'react';
import GruposTab, { AgrupacionesTab } from './GruposTab';
import MapaAula from './MapaAula';
import { QuienEsQuienPanel } from '../QuienEsQuien';
import { PreguntasTexto, ChipsClave } from '../EditorEscritura';
import ModalAgregarAGrupo from './ModalAgregarAGrupo';
import { db } from '../firebase';
import {
    collection, query, where, getDocs, getDoc, doc,
    updateDoc, deleteDoc, setDoc
} from 'firebase/firestore';
import { PASOS, INSTRUMENTOS_SEQ } from '../musicUtils';
import { ProgresoClase, TarjetaTemas } from '../temas/InformesTemas';
import { TarjetaFichaEnviada, TIPO_FICHA_ENVIADA } from '../fichas/guardarFichaSinSesion';
const ComicInformeCard = React.lazy(() => import('../comic/ComicInformeCard'));
const PhishingInformeCard = React.lazy(() => import('../phishing/PhishingInformeCard'));
import {
    BarChart2, Users, Calendar, TrendingUp, RefreshCw,
    ChevronDown, ChevronUp, Filter, Save, Edit2, CheckCircle,
    Trash2, AlertTriangle, X, Clock,
    Flame, Sword, Shield, Skull, Heart, Star, CloudRain, Sun, Zap, Ghost,
    Key, Map, Compass, Anchor, Bell, Book, Camera, Car, Castle, Crown,
    Droplet, Eye, Feather, Flag, Gift, Hammer, Home, Leaf, Moon, Music,
    Rocket, Scissors, Smile, Frown, Snowflake, Tent, Trees, Trophy, Umbrella,
    Wand, Watch, Wind, Wrench, Bug, Cat, Dog, Bird, Fish, Coffee, Mountain,
    Bike, Train, Plane
} from 'lucide-react';

const STORY_ICONS = {
    Flame, Sword, Shield, Skull, Heart, Star, CloudRain, Sun, Zap, Ghost,
    Key, Map, Compass, Anchor, Bell, Book, Camera, Car, Castle, Crown,
    Droplet, Eye, Feather, Flag, Gift, Hammer, Home, Leaf, Moon, Music,
    Rocket, Scissors, Smile, Frown, Snowflake, Tent, Trees, Trophy, Umbrella,
    Wand, Watch, Wind, Wrench, Bug, Cat, Dog, Bird, Fish, Coffee, Mountain,
    Bike, Train, Plane,
};
const DiceIcon = ({ name }) => {
    const Icon = STORY_ICONS[name];
    return Icon ? <Icon size={26} strokeWidth={1.5} /> : <span style={{ fontSize:'0.75rem' }}>{name}</span>;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const pctColor = (p) => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
const pctBg    = (p) => p >= 80 ? '#e8f5e9' : p >= 50 ? '#fff8e1' : '#fdecea';
const fmtFecha = (f) => {
    if (!f) return '—';
    const d = f?.toDate ? f.toDate() : new Date(f);
    return d.toLocaleDateString('es-ES', { day:'2-digit', month:'2-digit', year:'numeric' })
         + ' ' + d.toLocaleTimeString('es-ES', { hour:'2-digit', minute:'2-digit' });
};
const fmtTiempo = (s) => {
    if (s == null) return '—';
    const m = Math.floor(s / 60), sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
};
const ConfigBadge = ({ icon, label }) => (
    <span style={{ display:'inline-flex', alignItems:'center', gap:3, padding:'2px 8px', borderRadius:20, background:'#eef2ff', color:'#3b4fcc', fontSize:'0.72rem', fontWeight:600 }}>
        {icon} {label}
    </span>
);
const TIPO_LABEL  = { DIBUJO_TECNICO:'📐 Dibujo técnico', PAU:'🎓 PAU Matemáticas', PAU_FQ:'🎓 PAU Física y Química', PAU_IDIOMAS:'🎓 PAU Inglés y Francés', PAU_LENGUA:'🎓 PAU Lengua y Literatura', PAU_BIO:'🎓 PAU Biología', DERIVADAS:'📈 Derivadas', PROGRESO:'📈 Progreso por contenidos', SECUENCIA:'🧭 Secuencia', TRIGONOMETRIA:'🔺 Trigonometría', PHISHING:'🎣 ¿Phishing o legítimo?', CANGURO:'🦘 Canguro Matemático', DIAGNOSTICO:'📋 Prueba de diagnóstico', HOJA_FQ:'🧪 Hoja de Física y Química', LENGUA:'📖 Lengua', PATIO:'🛝 Patio de Juegos', ESCRITURA:'✍️ Trabajo de escritura', MINIAPP:'⚡ Mini-app', OCA:'🦆 Oca Matemática', CAZABURBUJAS:'🔵 Cazaburbujas', PIKATRON:'⚡ Pikatron', SOPA:'🔤 Sopa de Letras', WORDLE:'🟩 Wordle', AHORCADO:'🪢 Ahorcado', MATHLE:'🔢 Mathle', PASAPALABRA:'🔠 Pasapalabra', FUNCIONES:'∫ Funciones', FUNCIONES_ANALISIS:'📈 Análisis de Funciones', APAREJADOS:'🃏 Aparejados', STORYCUBES:'🎲 Story Cubes', IRREGULAR_VERBS:'🇬🇧 Verbos Irregulares', THINKHOOT:'🦉 PiLive', PILIVE_TARJETAS:'🃏 PiLive con tarjetas', CORRECTOR:'📝 Corrector de exámenes', MATHLIVE:'🧮 PiLive con operaciones', OLYMPICLIVE:'🏅 OlympicLive', ALGEBRA:'✖️ Álgebra', DOMINO:'🁣 Dominó', ESTADISTICA:'📊 Estadística', MUSIC_COMPASS:'🎵 Entrenamiento Auditivo', MUSIC_GAMES:'🎼 Juegos Musicales', GEOGRAFIA:'🌍 Test de Geografía', BIOLOGIA:'🔬 Test de Biología', FUTBOLQUIZZ:'⚽ Fútbol Quizz', BUNKER:'🎯 Bunker Quiz', CALAMAR:'🦑 Luz roja · Luz verde', OVNI:'🛸 Ovni Abducción', RACING3D:'🏁 Racing 3D', AVIONES:'✈️ Pilota el avión', ESQUI:'⛷️ Slalom 3D', EXPLORACION_ESPACIAL:'🚀 Misión Sistema Solar', ARCO:'🏹 Tiro con arco', CONDUCCION:'🛞 Simulador de conducción', INVASORES:'👾 Invasión Pi', CUERPO_HUMANO:'🦴 Cuerpo humano 3D', JEOPARDY:'💰 Money Board', GEOMETRIX:'📐 Geometrix', GEOMETRIX_COMPUESTO:'🏗️ Geometrix · Compuestas', PERIMETRO_AREA:'📏 Perímetro y Área', QUIEN_HISTORICO:'🧐 ¿Quién es quién? histórico', QUIZ_MANDOS:'🏆 Quiz con mandos', MATES_MANDOS:'🧮 Mates con mandos', PISTA_ROBOTS:'🤖 Pista de robots', FUTBOL_MANDOS:'⚽ Fútbol 3D con mandos', INVASORES_MANDOS:'👾 Invasión Pi con mandos', CALAMAR_MANDOS:'🦑 Luz roja · Luz verde con mandos', ESCAPE_MANDOS:'🎃 Escape room con mandos', CUERDA_MANDOS:'🪢 Tirón de cuerda con mandos', ARCADE_MANDOS:'🕹️ Arkade con mandos', PLATAFORMAS_MANDOS:'🏃 Pikatron 2 con mandos', PIKATRON_MANDOS:'⚡ Pikatron con mandos', BUNKER_MANDOS:'🎯 Bunker con mandos', BURBUJAS_MANDOS:'🔵 Burbujas con mandos', AHORCADO_MANDOS:'🪢 Ahorcado con mandos', SIXSEVEN_MANDOS:'6️⃣7️⃣ Six Seven con mandos', MONEYBOARD_MANDOS:'💰 Money Board con mandos', TRIVIAL_MANDOS:'🎲 Trivial con mandos' };
const TIPO_ICON   = { DIBUJO_TECNICO:'📐', PAU:'🎓', PAU_FQ:'🎓', PAU_IDIOMAS:'🎓', PAU_LENGUA:'🎓', PAU_BIO:'🎓', DERIVADAS:'📈', PROGRESO:'📈', SECUENCIA:'🧭', TRIGONOMETRIA:'🔺', PHISHING:'🎣', CANGURO:'🦘', DIAGNOSTICO:'📋', HOJA_FQ:'🧪', LENGUA:'📖', PATIO:'🛝', ESCRITURA:'✍️', MINIAPP:'⚡', OCA:'🦆', CAZABURBUJAS:'🔵', PIKATRON:'⚡', SOPA:'🔤', WORDLE:'🟩', AHORCADO:'🪢', MATHLE:'🔢', PASAPALABRA:'🔠', FUNCIONES:'∫', FUNCIONES_ANALISIS:'📈', APAREJADOS:'🃏', STORYCUBES:'🎲', IRREGULAR_VERBS:'🇬🇧', THINKHOOT:'🦉', PILIVE_TARJETAS:'🃏', CORRECTOR:'📝', MATHLIVE:'🧮', OLYMPICLIVE:'🏅', ALGEBRA:'✖️', DOMINO:'🁣', ESTADISTICA:'📊', MUSIC_COMPASS:'🎵', MUSIC_GAMES:'🎼', GEOGRAFIA:'🌍', BIOLOGIA:'🔬', FUTBOLQUIZZ:'⚽', BUNKER:'🎯', CALAMAR:'🦑', OVNI:'🛸', RACING3D:'🏁', AVIONES:'✈️', ESQUI:'⛷️', EXPLORACION_ESPACIAL:'🚀', ARCO:'🏹', CONDUCCION:'🛞', INVASORES:'👾', CUERPO_HUMANO:'🦴', JEOPARDY:'💰', GEOMETRIX:'📐', GEOMETRIX_COMPUESTO:'🏗️', PERIMETRO_AREA:'📏', QUIEN_HISTORICO:'🧐' , QUIZ_MANDOS:'🏆', MATES_MANDOS:'🧮', PISTA_ROBOTS:'🤖', FUTBOL_MANDOS:'⚽', INVASORES_MANDOS:'👾', CALAMAR_MANDOS:'🦑', ESCAPE_MANDOS:'🎃', CUERDA_MANDOS:'🪢', ARCADE_MANDOS:'🕹️', PLATAFORMAS_MANDOS:'🏃', PIKATRON_MANDOS:'⚡', BUNKER_MANDOS:'🎯', BURBUJAS_MANDOS:'🔵', AHORCADO_MANDOS:'🪢', SIXSEVEN_MANDOS:'6️⃣', MONEYBOARD_MANDOS:'💰', TRIVIAL_MANDOS:'🎲' };
const TIPO_LIVE = new Set(['THINKHOOT', 'PILIVE_TARJETAS', 'MATHLIVE', 'OLYMPICLIVE', 'QUIZ_MANDOS', 'MATES_MANDOS', 'PISTA_ROBOTS', 'ARCADE_MANDOS', 'PLATAFORMAS_MANDOS', 'PIKATRON_MANDOS', 'BUNKER_MANDOS', 'BURBUJAS_MANDOS', 'AHORCADO_MANDOS', 'SIXSEVEN_MANDOS', 'MONEYBOARD_MANDOS', 'TRIVIAL_MANDOS']);
const tipoLabel   = (t) => TIPO_LABEL[t] || ('🎮 ' + (t||'Juego'));
const tipoIcon    = (t) => TIPO_ICON[t]  || '🎮';

// ─── Colores de los filtros ───────────────────────────────────────────────────
const inp = { padding:'7px 10px', borderRadius:8, border:'1.5px solid #e0e4f0', fontSize:'0.85rem', outline:'none', fontFamily:'inherit' };

// ─── Búsqueda difusa de nombres ──────────────────────────────────────────────
const normNombre = s => (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
const similarNombre = (a, b) => {
    const na = normNombre(a), nb = normNombre(b);
    if (!na || !nb) return 0;
    if (na.includes(nb) || nb.includes(na)) return 1;
    const bigs = s => { const r=new Set(); for(let i=0;i<s.length-1;i++) r.add(s.slice(i,i+2)); return r; };
    const ba=bigs(na), bb=bigs(nb);
    const common=[...ba].filter(g=>bb.has(g)).length;
    return (2*common)/(ba.size+bb.size);
};
const jugadoresDeInforme = inf => {
    if (inf.historia) return inf.historia.map(s=>s.autor||'');
    return (inf.jugadores||[]).map(j=>typeof j==='string'?j:(j.nombre||''));
};

// ─── Componente principal ──────────────────────────────────────────────────────
export default function InformesJuegos({ usuario, googleToken }) {
    // Estado del código de profesor
    const [codigoProf,    setCodigoProf]    = useState('');
    const [codigoEdit,    setCodigoEdit]    = useState('');
    const [editandoCod,   setEditandoCod]   = useState(false);
    const [guardandoCod,  setGuardandoCod]  = useState(false);
    const [errCodigo,     setErrCodigo]     = useState('');
    const [codOK,         setCodOK]         = useState(false);

    // Datos
    const [informes,        setInformes]        = useState([]);
    const [ranking,         setRanking]         = useState([]);
    const [ritmosGuardados, setRitmosGuardados] = useState([]);
    const [cargando,        setCargando]        = useState(true);
    const [error,           setError]           = useState('');

    // Filtros
    const [filtroTipo,   setFiltroTipo]   = useState('');
    const [filtroMod,    setFiltroMod]    = useState('');
    const [filtroFecDes, setFiltroFecDes] = useState('');
    const [filtroFecHas, setFiltroFecHas] = useState('');
    const [mostrarFilt,  setMostrarFilt]  = useState(false);

    // UI
    const [expandido,    setExpandido]    = useState(null);
    const [borrando,     setBorrando]     = useState(null);
    const [borrandoOk,   setBorrandoOk]   = useState(null);
    const [modalAgregar, setModalAgregar] = useState(null);

    // Selección en lote
    const [modoSeleccion,   setModoSeleccion]   = useState(false);
    const [seleccionados,   setSeleccionados]   = useState(new Set());
    const [borrandoLote,    setBorrandoLote]    = useState(false);

    // Búsqueda por jugador
    const [busquedaJugador, setBusquedaJugador] = useState('');

    // ── Carga del código de profesor desde users collection ──────────────────
    const cargarCodigo = async () => {
        try {
            const snap = await getDoc(doc(db, 'users', usuario.uid));
            const data = snap.exists() ? snap.data() : {};
            if (data.codigoProfesor) {
                setCodigoProf(data.codigoProfesor);
                setCodigoEdit(data.codigoProfesor);
                // Cargar informes directamente aquí para no depender del useEffect
                cargar(data.codigoProfesor);
            } else {
                // Sugerir código basado en uid; profesor decide si guardarlo
                const auto = usuario.uid.substring(0,6).toUpperCase();
                setCodigoProf('');
                setCodigoEdit(auto);
                setEditandoCod(true);
                setCargando(false); // No hay código → no hay nada que cargar
            }
        } catch(e) {
            console.error('Error al cargar código:', e);
            setCargando(false);
        }
    };

    // ── Guardar código con comprobación de duplicados ─────────────────────────
    const guardarCodigo = async () => {
        const nuevo = codigoEdit.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (!nuevo || nuevo.length < 3) { setErrCodigo('El código debe tener al menos 3 caracteres.'); return; }
        setGuardandoCod(true); setErrCodigo(''); setCodOK(false);
        try {
            // Comprobar si el código ya existe (el ID del doc ES el código)
            const codigoDoc = await getDoc(doc(db, 'codigos_profesor', nuevo));
            if (codigoDoc.exists() && codigoDoc.data().uid !== usuario.uid) {
                setErrCodigo(`El código "${nuevo}" ya está en uso. Elige otro.`);
                setGuardandoCod(false); return;
            }
            // Liberar código anterior si tenía uno
            if (codigoProf && codigoProf !== nuevo) {
                await deleteDoc(doc(db, 'codigos_profesor', codigoProf));
            }
            // Reservar el nuevo código
            await setDoc(doc(db, 'codigos_profesor', nuevo), { uid: usuario.uid });
            // Guardar en el perfil del usuario
            await setDoc(doc(db, 'users', usuario.uid), { codigoProfesor: nuevo }, { merge: true });
            setCodigoProf(nuevo); setEditandoCod(false); setCodOK(true);
            setTimeout(() => setCodOK(false), 3000);
            cargar(nuevo);
        } catch (e) {
            console.error('Error:', e);
            setErrCodigo(`Error: ${e.message}`);
        }
        setGuardandoCod(false);
    };

    // ── Cargar informes ───────────────────────────────────────────────────────
    const cargar = useCallback(async (cod) => {
        const codigo = cod || codigoProf;
        setCargando(true); setError('');
        try {
            const resultados = [];

            // 1. Informes enviados con código (colección informes_juegos)
            if (codigo) {
                const snap = await getDocs(query(
                    collection(db, 'informes_juegos'),
                    where('codigoProfesor', '==', codigo)
                ));
                snap.docs.forEach(d => resultados.push({ id: d.id, ...d.data(), _origen: 'codigo' }));
                // Ordenar client-side para evitar índice compuesto
                resultados.sort((a,b) => {
                    const fa = a.fecha?.toDate ? a.fecha.toDate() : new Date(a.fecha||0);
                    const fb = b.fecha?.toDate ? b.fecha.toDate() : new Date(b.fecha||0);
                    return fb - fa;
                });
            }

            setInformes(resultados);

            // 2. Ritmos colaborativos recibidos
            if (codigo) {
                try {
                    const ritmosSnap = await getDocs(query(
                        collection(db, 'ritmos_guardados'),
                        where('codigoProfesor', '==', codigo)
                    ));
                    const ritmos = ritmosSnap.docs
                        .map(d => {
                            const data = d.data();
                            if (Array.isArray(data.grid) && !Array.isArray(data.grid[0])) {
                                data.grid = Array.from({ length: 4 }, (_, i) =>
                                    data.grid.slice(i * 16, (i + 1) * 16).map(Boolean)
                                );
                            }
                            return { id: d.id, ...data };
                        })
                        .sort((a, b) => {
                            const fa = a.creadoEn?.toDate ? a.creadoEn.toDate() : new Date(a.creadoEn || 0);
                            const fb = b.creadoEn?.toDate ? b.creadoEn.toDate() : new Date(b.creadoEn || 0);
                            return fb - fa;
                        });
                    setRitmosGuardados(ritmos);
                } catch (e) { console.error('ritmos_guardados:', e); }
            }

            // 3. Entradas de ranking de recursos propios
            const misRes = await getDocs(query(
                collection(db, 'resources'),
                where('profesorUid', '==', usuario.uid)
            ));
            const misIds = misRes.docs.map(d => d.id);
            const rankSnap = [];
            // Firestore no permite 'in' con +10 items; hacemos batches de 10
            for (let i = 0; i < misIds.length; i += 10) {
                const batch = misIds.slice(i, i+10);
                if (!batch.length) continue;
                const rq = await getDocs(query(
                    collection(db, 'ranking'),
                    where('recursoId', 'in', batch)
                ));
                rq.docs.forEach(d => rankSnap.push({ id: d.id, ...d.data(), _origen: 'ranking' }));
            }
            // Enriquecer con nombre del recurso
            const resMap = {};
            misRes.docs.forEach(d => { resMap[d.id] = d.data(); });
            const rankEnriquecido = rankSnap.map(r => ({
                ...r,
                _recursoTitulo: resMap[r.recursoId]?.titulo || r.recursoTitulo || '—',
                _tipoJuego:     resMap[r.recursoId]?.tipoJuego || r.tipoJuego || '',
            })).sort((a,b) => {
                const fa = a.fecha?.toDate ? a.fecha.toDate() : new Date(a.fecha||0);
                const fb = b.fecha?.toDate ? b.fecha.toDate() : new Date(b.fecha||0);
                return fb - fa;
            });
            setRanking(rankEnriquecido);
        } catch(e) {
            console.error(e);
            // Fallback sin orderBy si falta índice
            try {
                const snap2 = await getDocs(query(collection(db,'informes_juegos'), where('codigoProfesor','==',(cod||codigoProf))));
                const fb = snap2.docs.map(d=>({id:d.id,...d.data(),_origen:'codigo'})).sort((a,b)=>{
                    const fa2=a.fecha?.toDate?a.fecha.toDate():new Date(a.fecha||0);
                    const fb2=b.fecha?.toDate?b.fecha.toDate():new Date(b.fecha||0);
                    return fb2-fa2;
                });
                setInformes(fb);
            } catch(e2) {
                setError('Error al cargar. Puede que falte un índice de Firestore (ver consola).');
            }
        }
        setCargando(false);
    }, [codigoProf, usuario.uid]);

    useEffect(() => { cargarCodigo(); }, []);

    // ── Borrar informe individual ─────────────────────────────────────────────
    const borrar = async (id) => {
        setBorrando(id);
        try {
            await deleteDoc(doc(db, 'informes_juegos', id));
            setInformes(prev => prev.filter(i => i.id !== id));
            setBorrandoOk(id); setTimeout(()=>setBorrandoOk(null),2000);
        } catch(e) { alert('Error al borrar: ' + e.message); }
        setBorrando(null);
    };

    // ── Borrar en lote ────────────────────────────────────────────────────────
    const borrarLote = async () => {
        setBorrandoLote(true);
        try {
            await Promise.all([...seleccionados].map(id => deleteDoc(doc(db, 'informes_juegos', id))));
            setInformes(prev => prev.filter(i => !seleccionados.has(i.id)));
            setSeleccionados(new Set());
            setModoSeleccion(false);
        } catch(e) { alert('Error al borrar: ' + e.message); }
        setBorrandoLote(false);
    };

    const toggleSeleccion = (id) => setSeleccionados(prev => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
    });

    // ── Filtrado combinado ────────────────────────────────────────────────────
    const filtrarItem = (item) => {
        const tipo = item._tipoJuego || item.tipo || '';
        const mod  = item.modalidad  || '';
        if (filtroTipo && tipo !== filtroTipo) return false;
        if (filtroMod  && mod  !== filtroMod)  return false;
        const fecha = item.fecha?.toDate ? item.fecha.toDate() : item.fecha ? new Date(item.fecha) : null;
        if (fecha && filtroFecDes && fecha < new Date(filtroFecDes)) return false;
        if (fecha && filtroFecHas) {
            const hasta = new Date(filtroFecHas); hasta.setHours(23,59,59);
            if (fecha > hasta) return false;
        }
        return true;
    };

    const informesFilt = informes.filter(filtrarItem);
    const rankingFilt  = ranking.filter(filtrarItem);

    const informesFiltFinal = busquedaJugador
        ? informesFilt.filter(inf => jugadoresDeInforme(inf).some(n => similarNombre(n, busquedaJugador) >= 0.5))
        : informesFilt;

    // Opciones de filtro
    const todosItems = [...informes, ...ranking];
    const tiposOpts  = [...new Set(todosItems.map(i=>i._tipoJuego||i.tipo).filter(Boolean))];
    const modOpts    = [...new Set(informes.map(i=>i.modalidad).filter(Boolean))];

    // Resumen global
    const totPartidas  = informesFilt.length;
    const totJugadores = informesFilt.reduce((s,i)=>s+(i.jugadores?.length||0),0);
    const totInt       = informesFilt.reduce((s,i)=>s+(i.jugadores||[]).reduce((a,j)=>a+(j.intentos||0),0),0);
    const totAci       = informesFilt.reduce((s,i)=>s+(i.jugadores||[]).reduce((a,j)=>a+(j.aciertos||0),0),0);
    const pctGlobal    = totInt>0 ? Math.round(totAci/totInt*100) : null;
    const totRanking   = rankingFilt.length;
    const totRitmos    = ritmosGuardados.length;

    const filtrosActivos = !!(filtroTipo||filtroMod||filtroFecDes||filtroFecHas);

    const [pestañaActiva, setPestañaActiva] = useState('informes');

    return (
        <div style={{ fontFamily:'Arial,sans-serif', padding:'4px 0 40px' }}>

            {/* ── Pestañas ──────────────────────────────────────────────── */}
            <div style={{ display:'flex', gap:4, marginBottom:24, borderBottom:'2px solid #e0e4f0', overflowX:'auto', overflowY:'hidden', WebkitOverflowScrolling:'touch' }}>
                {[
                    { id:'informes',     label:'📋 Informes' },
                    { id:'grupos',       label:'👥 Grupos' },
                    { id:'agrupaciones', label:'🗂 Agrupaciones' },
                    { id:'plano',        label:'🪑 Plano' },
                    { id:'quienesquien', label:'🕵️ ¿Quién es quién?' },
                ].map(t => (
                    <button key={t.id} onClick={() => setPestañaActiva(t.id)}
                        style={{ padding:'10px 16px', border:'none', background:'none', fontWeight: pestañaActiva===t.id ? 700 : 400,
                            color: pestañaActiva===t.id ? '#1565C0' : '#7f8c8d', cursor:'pointer', fontSize:'0.9rem',
                            borderBottom: pestañaActiva===t.id ? '3px solid #1565C0' : '3px solid transparent',
                            marginBottom:-2, transition:'all 0.15s', whiteSpace:'nowrap', flexShrink:0 }}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ── Tab Grupos ────────────────────────────────────────────── */}
            {pestañaActiva === 'grupos' && <GruposTab usuario={usuario} googleToken={googleToken} />}
            {/* ── Tab Agrupaciones ──────────────────────────────────────── */}
            {pestañaActiva === 'agrupaciones' && <AgrupacionesTab usuario={usuario} />}
            {/* ── Tab Plano de clase ────────────────────────────────────── */}
            {pestañaActiva === 'plano' && <MapaAula usuario={usuario} />}
            {/* ── Tab ¿Quién es quién? ──────────────────────────────────── */}
            {pestañaActiva === 'quienesquien' && <QuienEsQuienPanel usuario={usuario} />}
            {pestañaActiva !== 'grupos' && pestañaActiva !== 'agrupaciones' && pestañaActiva !== 'plano' && pestañaActiva !== 'quienesquien' && <>

            {/* ── Cabecera ─────────────────────────────────────────────── */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:22, flexWrap:'wrap', gap:10 }}>
                <div>
                    <h2 style={{ color:'#2c3e50', margin:'0 0 4px', fontSize:'1.4rem', display:'flex', alignItems:'center', gap:8 }}>
                        <BarChart2 size={22} color="#1565C0"/> Informes de Juegos
                    </h2>
                    <p style={{ color:'#7f8c8d', margin:0, fontSize:'0.83rem' }}>
                        Resultados de alumnos por código de profesor y de tus recursos propios
                    </p>
                </div>
                <button onClick={()=>cargar()} disabled={cargando} style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 14px', borderRadius:8, border:'1px solid #bdc3c7', background:'white', cursor:'pointer', color:'#555', fontSize:'0.83rem' }}>
                    <RefreshCw size={14} style={{ animation: cargando?'spin 1s linear infinite':'none' }}/> Actualizar
                </button>
            </div>

            {/* ── Panel código de profesor ──────────────────────────────── */}
            <div style={{ background:'white', borderRadius:14, padding:'18px 20px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)', marginBottom:20, border:'1.5px solid #e3eaf8' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                    <div style={{ flex:1 }}>
                        <div style={{ fontSize:'0.75rem', fontWeight:700, color:'#7f8c8d', letterSpacing:.8, marginBottom:5 }}>
                            TU CÓDIGO DE PROFESOR (compártelo con los alumnos)
                        </div>
                        {editandoCod ? (
                            <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
                                <input
                                    value={codigoEdit}
                                    onChange={e=>setCodigoEdit(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,''))}
                                    maxLength={10}
                                    placeholder="Ej: PROFA1"
                                    style={{ ...inp, fontSize:'1.1rem', fontWeight:700, letterSpacing:2, width:140 }}
                                    onFocus={e=>e.target.style.borderColor='#1565C0'}
                                    onBlur={e=>e.target.style.borderColor='#e0e4f0'}
                                />
                                <button onClick={guardarCodigo} disabled={guardandoCod} style={{ padding:'7px 14px', borderRadius:8, border:'none', background:'#1565C0', color:'white', fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:6, fontSize:'0.85rem' }}>
                                    <Save size={14}/> {guardandoCod?'Comprobando…':'Guardar'}
                                </button>
                                {codigoProf && <button onClick={()=>{setEditandoCod(false);setCodigoEdit(codigoProf);setErrCodigo('');}} style={{ padding:'7px 10px', borderRadius:8, border:'1px solid #ddd', background:'white', cursor:'pointer' }}><X size={14}/></button>}
                            </div>
                        ) : (
                            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                                <span style={{ fontSize:'1.6rem', fontWeight:900, color:'#1565C0', letterSpacing:3, fontFamily:'monospace' }}>
                                    {codigoProf || '—'}
                                </span>
                                <button onClick={()=>{setEditandoCod(true);setErrCodigo('');}} style={{ padding:'5px 10px', borderRadius:8, border:'1px solid #ddd', background:'#f8f9fa', cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontSize:'0.8rem', color:'#555' }}>
                                    <Edit2 size={12}/> Editar
                                </button>
                                {codOK && <span style={{ color:'#27ae60', fontSize:'0.8rem', display:'flex', alignItems:'center', gap:4 }}><CheckCircle size={14}/> Guardado</span>}
                            </div>
                        )}
                        {errCodigo && <div style={{ color:'#e74c3c', fontSize:'0.78rem', marginTop:5, display:'flex', alignItems:'center', gap:5 }}><AlertTriangle size={12}/>{errCodigo}</div>}
                    </div>
                    {codigoProf && (
                        <div style={{ background:'#f0f4ff', borderRadius:10, padding:'8px 14px', fontSize:'0.78rem', color:'#1565C0', textAlign:'center', flexShrink:0 }}>
                            <div style={{ fontWeight:700, marginBottom:2 }}>Los alumnos introducen este código</div>
                            <div style={{ color:'#7f8c8d' }}>al finalizar una partida para enviarte sus resultados</div>
                        </div>
                    )}
                </div>
            </div>

            {error && <div style={{ background:'#fdecea', border:'1px solid #e74c3c', borderRadius:8, padding:'10px 14px', color:'#c0392b', marginBottom:16, fontSize:'0.85rem' }}>{error}</div>}

            {/* ── Tarjetas de resumen ───────────────────────────────────── */}
            {!cargando && (totPartidas > 0 || totRanking > 0 || totRitmos > 0) && (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))', gap:10, marginBottom:20 }}>
                    {[
                        { icon:'📋', val:totPartidas,   lbl:'Partidas (código)' },
                        { icon:'👥', val:totJugadores,  lbl:'Jugadores' },
                        { icon:'✅', val:`${totAci}/${totInt}`, lbl:'Aciertos' },
                        { icon:'📊', val:pctGlobal!=null?`${pctGlobal}%`:'—', lbl:'% acierto', color:pctGlobal!=null?pctColor(pctGlobal):undefined },
                        { icon:'🏆', val:totRanking,    lbl:'En ranking' },
                        { icon:'🥁', val:totRitmos,     lbl:'Ritmos' },
                    ].map((c,k)=>(
                        <div key={k} style={{ background:'white', borderRadius:12, padding:'12px', boxShadow:'0 2px 8px rgba(0,0,0,0.05)', textAlign:'center' }}>
                            <div style={{ fontSize:'1.3rem', marginBottom:2 }}>{c.icon}</div>
                            <div style={{ fontSize:'1.2rem', fontWeight:'bold', color:c.color||'#2c3e50' }}>{c.val}</div>
                            <div style={{ fontSize:'0.68rem', color:'#95a5a6', lineHeight:1.2 }}>{c.lbl}</div>
                        </div>
                    ))}
                </div>
            )}

            {/* ── Filtros ───────────────────────────────────────────────── */}
            <div style={{ marginBottom:16 }}>
                <button onClick={()=>setMostrarFilt(!mostrarFilt)} style={{ display:'flex', alignItems:'center', gap:6, padding:'7px 12px', borderRadius:8, border:`1.5px solid ${filtrosActivos?'#1565C0':'#ddd'}`, background:filtrosActivos?'#e8f0fe':'white', color:filtrosActivos?'#1565C0':'#555', cursor:'pointer', fontSize:'0.82rem', fontWeight:filtrosActivos?700:400 }}>
                    <Filter size={14}/> Filtros {filtrosActivos&&`(activos)`} {mostrarFilt?<ChevronUp size={14}/>:<ChevronDown size={14}/>}
                </button>
                {mostrarFilt && (
                    <div style={{ background:'white', borderRadius:10, padding:'14px 16px', marginTop:8, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', display:'flex', flexWrap:'wrap', gap:10, alignItems:'flex-end' }}>
                        {tiposOpts.length > 1 && (
                            <div>
                                <div style={{ fontSize:'0.72rem', color:'#7f8c8d', marginBottom:4 }}>Tipo de juego</div>
                                <select value={filtroTipo} onChange={e=>setFiltroTipo(e.target.value)} style={inp}>
                                    <option value="">Todos</option>
                                    {tiposOpts.map(t=><option key={t} value={t}>{tipoLabel(t)}</option>)}
                                </select>
                            </div>
                        )}
                        {modOpts.length > 1 && (
                            <div>
                                <div style={{ fontSize:'0.72rem', color:'#7f8c8d', marginBottom:4 }}>Modalidad</div>
                                <select value={filtroMod} onChange={e=>setFiltroMod(e.target.value)} style={inp}>
                                    <option value="">Todas</option>
                                    {modOpts.map(m=><option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>
                        )}
                        <div>
                            <div style={{ fontSize:'0.72rem', color:'#7f8c8d', marginBottom:4 }}>Desde</div>
                            <input type="date" value={filtroFecDes} onChange={e=>setFiltroFecDes(e.target.value)} style={inp}/>
                        </div>
                        <div>
                            <div style={{ fontSize:'0.72rem', color:'#7f8c8d', marginBottom:4 }}>Hasta</div>
                            <input type="date" value={filtroFecHas} onChange={e=>setFiltroFecHas(e.target.value)} style={inp}/>
                        </div>
                        {filtrosActivos && (
                            <button onClick={()=>{setFiltroTipo('');setFiltroMod('');setFiltroFecDes('');setFiltroFecHas('');}} style={{ padding:'7px 12px', borderRadius:8, border:'1px solid #e74c3c', background:'white', color:'#e74c3c', cursor:'pointer', fontSize:'0.82rem' }}>
                                ✕ Limpiar
                            </button>
                        )}
                    </div>
                )}
            </div>

            {cargando ? (
                <div style={{ textAlign:'center', padding:'50px 0', color:'#95a5a6' }}>
                    <RefreshCw size={30} style={{ animation:'spin 1s linear infinite', display:'block', margin:'0 auto 12px' }}/>
                    Cargando informes…
                </div>
            ) : (
                <>
                    {/* ── Sección: Informes por código ───────────────────── */}
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10, flexWrap:'wrap' }}>
                        <SectionTitle icon="📋" title="Enviados con código" count={informesFiltFinal.length} />
                        <div style={{ flex:1 }}/>
                        {/* Toolbar selección */}
                        <button onClick={() => { setModoSeleccion(!modoSeleccion); setSeleccionados(new Set()); }}
                            style={{ padding:'5px 11px', borderRadius:7, border:`1.5px solid ${modoSeleccion?'#e74c3c':'#bdc3c7'}`, background:modoSeleccion?'#fdecea':'white', color:modoSeleccion?'#e74c3c':'#555', cursor:'pointer', fontSize:'0.78rem', fontWeight:600 }}>
                            {modoSeleccion ? '✕ Cancelar' : '☑ Seleccionar'}
                        </button>
                        {modoSeleccion && (
                            <button onClick={() => setSeleccionados(new Set(informesFiltFinal.map(i=>i.id)))}
                                style={{ padding:'5px 11px', borderRadius:7, border:'1.5px solid #1565C0', background:'#e8f0fe', color:'#1565C0', cursor:'pointer', fontSize:'0.78rem', fontWeight:600 }}>
                                Seleccionar todo
                            </button>
                        )}
                        {modoSeleccion && seleccionados.size > 0 && (
                            <button onClick={() => { if(window.confirm(`¿Eliminar ${seleccionados.size} informe(s)? Esta acción no se puede deshacer.`)) borrarLote(); }}
                                disabled={borrandoLote}
                                style={{ padding:'5px 11px', borderRadius:7, border:'none', background: borrandoLote?'#aaa':'#e74c3c', color:'white', cursor:'pointer', fontSize:'0.78rem', fontWeight:700 }}>
                                {borrandoLote ? 'Eliminando…' : `🗑 Eliminar ${seleccionados.size}`}
                            </button>
                        )}
                    </div>

                    {/* Banner búsqueda jugador */}
                    {busquedaJugador && (
                        <div style={{ background:'#e8f0fe', borderRadius:10, padding:'9px 14px', marginBottom:10, display:'flex', alignItems:'center', gap:10 }}>
                            <span style={{ fontSize:'0.84rem', color:'#1565C0', flex:1 }}>
                                🔍 Resultados de <strong>"{busquedaJugador}"</strong> — {informesFiltFinal.length} partida(s)
                            </span>
                            <button onClick={()=>setBusquedaJugador('')}
                                style={{ background:'none', border:'none', cursor:'pointer', color:'#1565C0', fontSize:'1rem', padding:0 }}>✕</button>
                        </div>
                    )}

                    <ProgresoClase informes={informesFilt} />
                    {informesFiltFinal.length === 0 ? (
                        <EmptyCard msg={codigoProf ? (busquedaJugador ? 'Sin resultados para ese jugador.' : 'Aún no hay informes con este código.') : 'Configura tu código de profesor para recibir informes.'} />
                    ) : (
                        <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:28 }}>
                            {informesFiltFinal.map(inf => {
                                const tipo = inf._tipoJuego || inf.tipo || '';
                                const selec = seleccionados.has(inf.id);
                                // Phishing: todos los envíos (alumnos y profes) en UNA tarjeta, en el sitio del primero
                                if (tipo === 'PHISHING') {
                                    const todosPhishing = informesFiltFinal.filter(i => (i._tipoJuego || i.tipo) === 'PHISHING');
                                    if (todosPhishing[0]?.id !== inf.id) return null;
                                    return (
                                        <React.Suspense key="phishing-todos" fallback={<div style={{ padding: 14, color: '#999' }}>Cargando resultados…</div>}>
                                            <PhishingInformeCard
                                                infs={todosPhishing}
                                                codigoProf={codigoProf}
                                                onBorrar={borrar}
                                                borrandoId={borrando}
                                                modoSeleccion={modoSeleccion}
                                                seleccionados={seleccionados}
                                                onSeleccionar={toggleSeleccion}
                                                onBuscarJugador={setBusquedaJugador}
                                            />
                                        </React.Suspense>
                                    );
                                }
                                if (tipo === 'PROGRESO' || tipo === 'SECUENCIA') return (
                                    <TarjetaTemas key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'ESCRITURA') return (
                                    <EscrituraCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'HOJA_FQ') return (
                                    <HojaFQCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                // Ficha PDF que el profe se ha enviado con su código (sin sesión): guardarla en sus fichas
                                if (tipo === TIPO_FICHA_ENVIADA) return <TarjetaFichaEnviada key={inf.id} inf={inf} onHecho={() => cargar()} />;
                                if (tipo === 'MINIAPP') return (
                                    <MiniAppCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'VANILA') return (
                                    <VaniLaCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'ENIGMIC') return (
                                    <EnigmicCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'MUSIC_COMPASS') return (
                                    <MusicCompassCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'ECUACION_SISTEMAS') return (
                                    <EcuacionSistemasCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'POTENCIAS_RAICES') return (
                                    <PotenciasRaicesCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'STORYCUBES') return (
                                    <StoryCubesCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        onAgregarAGrupo={()=>setModalAgregar(inf)}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'CONTABILIDAD_SUPER') return (
                                    <ContabilidadSuperCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'EMPRESA_SOLAR') return (
                                    <EmpresaSolarCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'CANGURO') return (
                                    <CanguroCard key={inf.id} inf={inf} onBorrar={()=>borrar(inf.id)} borrando={borrando===inf.id} borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion} seleccionado={selec} onSeleccionar={()=>toggleSeleccion(inf.id)} onBuscarJugador={setBusquedaJugador} />
                                );
                                if (tipo === 'DIAGNOSTICO') return (
                                    <DiagnosticoCard key={inf.id} inf={inf} onBorrar={()=>borrar(inf.id)} borrando={borrando===inf.id} borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion} seleccionado={selec} onSeleccionar={()=>toggleSeleccion(inf.id)} onBuscarJugador={setBusquedaJugador} />
                                );
                                if (tipo === 'MUSIC_GAMES') return (
                                    <MusicGamesCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'OAOA') return (
                                    <OAOACard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'CALCULO') return (
                                    <CalculoCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'UNIDADES' || tipo === 'TRIGONOMETRIA' || tipo === 'DERIVADAS' || tipo === 'DIBUJO_TECNICO' || tipo === 'PAU' || tipo === 'PAU_FQ' || tipo === 'PAU_IDIOMAS' || tipo === 'PAU_LENGUA' || tipo === 'PAU_BIO') return (
                                    <FraccionesCard titulo={tipo === 'UNIDADES' ? 'Cambio de unidades' : tipo === 'DERIVADAS' ? 'Derivadas' : tipo === 'DIBUJO_TECNICO' ? 'Dibujo técnico' : tipo === 'PAU' ? 'PAU Matemáticas' : tipo === 'PAU_FQ' ? 'PAU Física y Química' : tipo === 'PAU_IDIOMAS' ? 'PAU Inglés y Francés' : tipo === 'PAU_LENGUA' ? 'PAU Lengua y Literatura' : tipo === 'PAU_BIO' ? 'PAU Biología' : 'Trigonometría'} emoji={tipo === 'UNIDADES' ? '🔁' : tipo === 'DERIVADAS' ? '📈' : tipo === 'DIBUJO_TECNICO' ? '📐' : tipo.startsWith('PAU') ? '🎓' : '🔺'}
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'FRACCIONES') return (
                                    <FraccionesCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'LINEA_TIEMPO') return (
                                    <LineaTiempoCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'JEOPARDY') return (
                                    <MoneyBoardCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'CUERPO_HUMANO') return (
                                    <CuerpoHumanoCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'CONDUCCION') return (
                                    <ConduccionCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'OVNI') return (
                                    <OvniCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'INVASORES') return (
                                    <InvasoresCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'CALAMAR') return (
                                    <CalamarCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'COMIC') return (
                                    <React.Suspense key={inf.id} fallback={<div style={{ padding: 14, color: '#999' }}>Cargando cómic…</div>}>
                                        <ComicInformeCard
                                            inf={inf}
                                            onBorrar={()=>borrar(inf.id)}
                                            borrando={borrando===inf.id}
                                            borradoOk={borrandoOk===inf.id}
                                            modoSeleccion={modoSeleccion}
                                            seleccionado={selec}
                                            onSeleccionar={()=>toggleSeleccion(inf.id)}
                                            onBuscarJugador={setBusquedaJugador}
                                        />
                                    </React.Suspense>
                                );
                                if (tipo === 'ESCULPIR_3D') return (
                                    <EsculpirCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'VISOR_3D') return (
                                    <Visor3DCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'BUNKER') return (
                                    <BunkerCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                if (tipo === 'FUTBOLQUIZZ') return (
                                    <FutbolQuizzCard
                                        key={inf.id} inf={inf}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                                return (
                                    <InformeCard
                                        key={inf.id} inf={inf}
                                        expandido={expandido===inf.id}
                                        onToggle={()=>{ if(!modoSeleccion) setExpandido(expandido===inf.id?null:inf.id); else toggleSeleccion(inf.id); }}
                                        onBorrar={()=>borrar(inf.id)}
                                        borrando={borrando===inf.id}
                                        borradoOk={borrandoOk===inf.id}
                                        canDelete={true}
                                        onAgregarAGrupo={()=>setModalAgregar(inf)}
                                        modoSeleccion={modoSeleccion}
                                        seleccionado={selec}
                                        onSeleccionar={()=>toggleSeleccion(inf.id)}
                                        onBuscarJugador={setBusquedaJugador}
                                    />
                                );
                            })}
                        </div>
                    )}

                    {/* ── Sección: Ritmos colaborativos ──────────────────── */}
                    <SectionTitle icon="🥁" title="Ritmos de alumnos" count={totRitmos} />
                    {totRitmos === 0 ? (
                        <EmptyCard msg={codigoProf ? 'Aún no has recibido ningún ritmo.' : 'Configura tu código para recibir ritmos.'} />
                    ) : (
                        <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:28 }}>
                            {ritmosGuardados.map(r => <RitmoCard key={r.id} ritmo={r} />)}
                        </div>
                    )}

                    {/* ── Sección: Ranking de recursos propios ───────────── */}
                    <SectionTitle icon="🏆" title="Ranking de tus recursos" count={rankingFilt.length} subtitle="Solo lectura — pertenecen al ranking global" />
                    {rankingFilt.length === 0 ? (
                        <EmptyCard msg="Aún no hay entradas de ranking en tus recursos." />
                    ) : (
                        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                            {rankingFilt.map(r => <RankingCard key={r.id} r={r} />)}
                        </div>
                    )}
                </>
            )}

            <style>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
            </>}

            {/* ── Modal añadir a grupo ────────────────────────────────────── */}
            {modalAgregar && (
                <ModalAgregarAGrupo
                    informe={modalAgregar}
                    profesorUid={usuario.uid}
                    googleToken={googleToken}
                    onClose={() => setModalAgregar(null)}
                />
            )}
        </div>
    );
}

// ─── Subcomponentes ───────────────────────────────────────────────────────────
const SectionTitle = ({ icon, title, count, subtitle }) => (
    <div style={{ display:'flex', alignItems:'baseline', gap:8, marginBottom:10 }}>
        <span style={{ fontSize:'1.1rem' }}>{icon}</span>
        <span style={{ fontWeight:700, color:'#2c3e50', fontSize:'1rem' }}>{title}</span>
        <span style={{ background:'#e8f0fe', color:'#1565C0', borderRadius:20, padding:'1px 8px', fontSize:'0.75rem', fontWeight:700 }}>{count}</span>
        {subtitle && <span style={{ color:'#95a5a6', fontSize:'0.75rem' }}> · {subtitle}</span>}
    </div>
);

const EmptyCard = ({ msg }) => (
    <div style={{ background:'white', borderRadius:12, padding:'28px 20px', textAlign:'center', color:'#95a5a6', boxShadow:'0 2px 8px rgba(0,0,0,0.04)', marginBottom:20, fontSize:'0.88rem' }}>
        <div style={{ fontSize:'2rem', marginBottom:8 }}>📭</div>{msg}
    </div>
);

const pctColor2 = (p) => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
const pctBg2    = (p) => p >= 80 ? '#e8f5e9' : p >= 50 ? '#fff8e1' : '#fdecea';

// ─── Detalle genérico de cada jugador ─────────────────────────────────────────
// Lo que el alumno vio en su resumen final:
//   j.desglose: [{ nombre, aciertos, total }]   (p. ej. «Comprensión 3/4 · Huecos 5/8»)
//   j.detalles: [{ titulo, pct }]               (Omninteractive / VideoQuizz)
//   j.repaso / j.preguntas: [{ enunciado|pregunta|nombre, ok|correcto, dada, correcta }]
const normalizarRepaso = (lista) => (Array.isArray(lista) ? lista : [])
    .filter(it => it && typeof it === 'object')
    .map(it => ({
        texto: String(it.enunciado ?? it.pregunta ?? it.nombre ?? it.texto ?? ''),
        ok: !!(it.ok ?? it.correcto ?? it.correct),
        dada: it.dada != null ? String(it.dada) : '',
        correcta: it.correcta != null ? String(it.correcta) : '',
        nota: it.explicacion ? String(it.explicacion) : '',
    }))
    .filter(it => it.texto);

const DetalleRespuestasJugadores = ({ jugadores = [] }) => {
    const [verAciertos, setVerAciertos] = useState(false);
    const datos = jugadores.map(j => ({
        nombre: j.nombre,
        desglose: [
            ...(Array.isArray(j.desglose) ? j.desglose : []).map(d => ({ nombre: d.nombre, txt: `${d.aciertos ?? 0}/${d.total ?? 0}`, pct: d.total ? Math.round((d.aciertos || 0) / d.total * 100) : null })),
            ...(Array.isArray(j.detalles) ? j.detalles : []).filter(d => d && d.titulo != null && d.pct != null).map(d => ({ nombre: d.titulo, txt: `${d.pct}%`, pct: d.pct })),
        ],
        repaso: normalizarRepaso(j.repaso || j.preguntas),
    })).filter(d => d.desglose.length || d.repaso.length);
    if (!datos.length) return null;
    const varios = jugadores.length > 1;
    const hayAciertos = datos.some(d => d.repaso.some(r => r.ok));
    return (
        <div style={{ marginTop:12, display:'flex', flexDirection:'column', gap:10 }}>
            {datos.map((d, k) => {
                const fallos = d.repaso.filter(r => !r.ok);
                const aciertos = d.repaso.filter(r => r.ok);
                return (
                    <div key={k} style={{ padding:'10px 12px', background:'#f8f9fa', borderRadius:10, border:'1px solid #ecf0f1' }}>
                        {varios && <div style={{ fontWeight:700, fontSize:'0.82rem', color:'#2c3e50', marginBottom:6 }}>{d.nombre}</div>}
                        {d.desglose.length > 0 && (
                            <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom: d.repaso.length ? 10 : 0 }}>
                                {d.desglose.map((x, i) => (
                                    <span key={i} style={{ padding:'3px 9px', borderRadius:20, background: x.pct != null ? pctBg2(x.pct) : '#eef2f7', color: x.pct != null ? pctColor2(x.pct) : '#34495e', fontWeight:700, fontSize:'0.76rem' }}>
                                        {x.nombre}: {x.txt}
                                    </span>
                                ))}
                            </div>
                        )}
                        {d.repaso.length > 0 && (
                            <>
                                <div style={{ fontSize:'0.72rem', color:'#e74c3c', fontWeight:700, letterSpacing:.5, marginBottom:6 }}>
                                    {fallos.length ? `✗ EN QUÉ HA FALLADO (${fallos.length})` : '✓ SIN FALLOS'}
                                </div>
                                {fallos.map((r, i) => (
                                    <div key={i} style={{ background:'#fdecea', borderRadius:7, padding:'5px 9px', marginBottom:4, fontSize:'0.8rem', color:'#2c3e50' }}>
                                        <b>{r.texto}</b>
                                        {(r.dada || r.correcta) && (
                                            <div style={{ fontSize:'0.76rem', marginTop:1 }}>
                                                {r.dada ? <>Respondió <s style={{ color:'#c0392b' }}>{r.dada}</s></> : <span style={{ color:'#7f8c8d' }}>Sin respuesta</span>}
                                                {r.correcta && <> · correcta: <b style={{ color:'#27ae60' }}>{r.correcta}</b></>}
                                            </div>
                                        )}
                                        {r.nota && <div style={{ fontSize:'0.74rem', color:'#7f8c8d', marginTop:1 }}>{r.nota}</div>}
                                    </div>
                                ))}
                                {aciertos.length > 0 && verAciertos && (
                                    <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginTop:6 }}>
                                        {aciertos.map((r, i) => (
                                            <span key={i} style={{ background:'#eefaf0', borderRadius:6, padding:'2px 7px', fontSize:'0.76rem', color:'#2c3e50' }}>✓ {r.texto}</span>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                );
            })}
            {hayAciertos && (
                <button onClick={e => { e.stopPropagation(); setVerAciertos(v => !v); }}
                    style={{ alignSelf:'flex-start', padding:'4px 10px', borderRadius:8, border:'1px solid #c8e6c9', background:'#e8f5e9', color:'#27ae60', cursor:'pointer', fontWeight:600, fontSize:'0.75rem' }}>
                    {verAciertos ? 'Ocultar aciertos' : 'Ver también los aciertos'}
                </button>
            )}
        </div>
    );
};

const InformeCard = ({ inf, expandido, onToggle, onBorrar, borrando, borradoOk, canDelete, onAgregarAGrupo, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const jugs   = inf.jugadores || [];
    const totInt = jugs.reduce((s,j)=>s+(j.intentos||0), 0);
    const totAci = jugs.reduce((s,j)=>s+(j.aciertos||0), 0);
    const pct    = totInt > 0 ? Math.round(totAci/totInt*100) : (jugs.length>0 ? Math.round(jugs.reduce((s,j)=>s+(j.porcentaje||0),0)/jugs.length) : 0);
    const tipo   = inf._tipoJuego || inf.tipo || '';

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1px solid #f0f0f0', transition:'border 0.1s' }}>
            <div onClick={onToggle} style={{ padding:'11px 15px', cursor:'pointer', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}}
                        onClick={e=>e.stopPropagation()}
                        style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.3rem' }}>{tipoIcon(tipo)}</span>
                <div style={{ flex:1, minWidth:100 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        {tipoLabel(tipo)}
                        {(inf.recursoTitulo || inf.titulo) && <span style={{ marginLeft:6, fontWeight:600, color:'#34495e' }}>· {inf.recursoTitulo || inf.titulo}</span>}
                        {inf.modalidad && <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.8rem' }}>{inf.modalidad}</span>}
                        <ChipReto reto={inf.jugadores?.[0]?.reto} />
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1, display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' }}>
                        <span style={{ display:'flex', alignItems:'center', gap:4 }}><Clock size={10}/>{fmtFecha(inf.fecha)}</span>
                        {inf.hoja && <span>📄 {inf.hoja}</span>}
                        {inf.jugadores?.[0]?.configuracion && !['GEOMETRIX', 'GEOMETRIX_COMPUESTO', 'PERIMETRO_AREA'].includes(tipo) && <span>⚙️ {inf.jugadores[0].configuracion}</span>}
                    </div>
                </div>
                <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                    {jugs.slice(0,3).map((j,k)=> j.nombre ? (
                        <span key={k} onClick={e=>{ e.stopPropagation(); onBuscarJugador?.(j.nombre); }}
                            style={{ padding:'2px 7px', borderRadius:20, background:'#f0f0f0', fontSize:'0.72rem', color:'#555', cursor:'pointer' }}
                            title={`Ver todos los resultados de ${j.nombre}`}>
                            {j.nombre}
                        </span>
                    ) : null)}
                    {jugs.length>3 && <span style={{ padding:'2px 7px', borderRadius:20, background:'#f0f0f0', fontSize:'0.72rem', color:'#555' }}>+{jugs.length-3}</span>}
                </div>
                <span style={{ padding:'3px 9px', borderRadius:20, background:pctBg2(pct), color:pctColor2(pct), fontWeight:700, fontSize:'0.8rem', flexShrink:0 }}>{pct}%</span>
                {!modoSeleccion && (
                    <button
                        onClick={e=>{ e.stopPropagation(); onAgregarAGrupo?.(); }}
                        style={{ padding:'4px 9px', borderRadius:7, border:'1px solid #c8e6c9', background:'#e8f5e9', color:'#27ae60', cursor:'pointer', flexShrink:0, fontWeight:600, fontSize:'0.75rem', display:'flex', alignItems:'center', gap:4 }}
                        title="Añadir calificación a un grupo"
                    >
                        <Users size={12}/> Añadir a grupo
                    </button>
                )}
                {canDelete && !modoSeleccion && (
                    <button
                        onClick={e=>{ e.stopPropagation(); setConfirmar(true); }}
                        style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }}
                        title="Eliminar informe"
                    ><Trash2 size={13}/></button>
                )}
                {!modoSeleccion && (expandido ? <ChevronUp size={16} color="#aaa"/> : <ChevronDown size={16} color="#aaa"/>)}
            </div>

            {/* Confirmación borrado */}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe? Esta acción no se puede deshacer.</span>
                    <button onClick={()=>{ setConfirmar(false); onBorrar(); }} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>
                        {borrando?'Borrando…':'Eliminar'}
                    </button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}

            {/* Detalle */}
            {expandido && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'12px 15px' }}>
                    {/* Config badges */}
                    {(() => {
                        const cfg = inf.config || {};
                        const jugador0 = (inf.jugadores || [])[0] || {};
                        const badges = [];
                        if (tipo === 'MATHLE') {
                            if (cfg.operacion) badges.push(<ConfigBadge key="op" icon="➕" label={cfg.operacion}/>);
                            if (cfg.cifras)    badges.push(<ConfigBadge key="cif" icon="🔢" label={`${cfg.cifras} cifras`}/>);
                        } else if (tipo === 'WORDLE') {
                            if (cfg.idioma)   badges.push(<ConfigBadge key="id" icon="🌐" label={cfg.idioma}/>);
                            if (cfg.longitud) badges.push(<ConfigBadge key="lon" icon="🔤" label={`${cfg.longitud} letras`}/>);
                            if (cfg.modo)     badges.push(<ConfigBadge key="modo" icon="🎮" label={cfg.modo}/>);
                        } else if (tipo === 'SOPA') {
                            if (cfg.idioma)      badges.push(<ConfigBadge key="id" icon="🌐" label={cfg.idioma}/>);
                            if (cfg.numPalabras) badges.push(<ConfigBadge key="np" icon="📝" label={`${cfg.numPalabras} palabras`}/>);
                        } else if (tipo === 'AHORCADO') {
                            if (cfg.idioma) badges.push(<ConfigBadge key="id" icon="🌐" label={cfg.idioma}/>);
                            if (cfg.modo)   badges.push(<ConfigBadge key="modo" icon="🎮" label={cfg.modo === 'TIME_ATTACK' ? 'Contrarreloj' : 'Clásico'}/>);
                        } else if (tipo === 'IRREGULAR_VERBS') {
                            if (cfg.nivel)     badges.push(<ConfigBadge key="niv" icon="📊" label={cfg.nivel}/>);
                            if (cfg.numVerbos) badges.push(<ConfigBadge key="nv" icon="🔢" label={`${cfg.numVerbos} verbos`}/>);
                            if (cfg.modo)      badges.push(<ConfigBadge key="modo" icon="📝" label={cfg.modo}/>);
                        } else if (tipo === 'GEOGRAFIA') {
                            const modoLabel = { mundo:'Países del Mundo', provincias:'Provincias ESP', fisico:'Geo. Física', banderas:'Banderas' };
                            const modoIcon  = { mundo:'🌍', provincias:'🗺️', fisico:'🏔️', banderas:'🚩' };
                            if (cfg.modoJuego)     badges.push(<ConfigBadge key="mj" icon={modoIcon[cfg.modoJuego]||'🌍'} label={modoLabel[cfg.modoJuego] || cfg.modoJuego}/>);
                            if (cfg.zona)          badges.push(<ConfigBadge key="z"  icon="📍" label={cfg.zona}/>);
                            if (cfg.tipoElemento)  badges.push(<ConfigBadge key="te" icon="🌊" label={cfg.tipoElemento}/>);
                            if (cfg.tipoPregunta)  badges.push(<ConfigBadge key="tp" icon="❓" label={cfg.tipoPregunta}/>);
                            if (cfg.modoRespuesta) badges.push(<ConfigBadge key="mr" icon="📝" label={cfg.modoRespuesta}/>);
                        } else if (tipo === 'IMPERIOS') {
                            if (cfg.imperio)     badges.push(<ConfigBadge key="imp" icon="🏛️" label={cfg.imperio}/>);
                            if (cfg.paisesTotal != null)    badges.push(<ConfigBadge key="pt" icon="🗺️" label={`${cfg.fase1Aciertos ?? 0}/${cfg.paisesTotal} países`}/>);
                            if (cfg.preguntasTotal != null) badges.push(<ConfigBadge key="qt" icon="❓" label={`${cfg.fase2Aciertos ?? 0}/${cfg.preguntasTotal} preguntas`}/>);
                        } else if (tipo === 'BIOLOGIA') {
                          const modoLabel = { cuerpo:'Partes del Cuerpo', musculos:'Músculos', huesos:'Huesos', circulatorio:'Sist. Circulatorio', digestivo:'Sist. Digestivo', respiratorio:'Sist. Respiratorio' };
                          const modoIcon  = { cuerpo:'🧍', musculos:'💪', huesos:'🦴', circulatorio:'🫀', digestivo:'🍽️', respiratorio:'🫁' };
                          if (cfg.modoJuego)     badges.push(<ConfigBadge key="mj" icon={modoIcon[cfg.modoJuego]||'🔬'} label={modoLabel[cfg.modoJuego]||cfg.modoJuego}/>);
                          if (cfg.nivel)         badges.push(<ConfigBadge key="niv" icon="📊" label={cfg.nivel}/>);
                          if (cfg.modoRespuesta) badges.push(<ConfigBadge key="mr" icon="📝" label={cfg.modoRespuesta}/>);
                        } else if (tipo === 'FUNCIONES_ANALISIS') {
                            const tf = cfg.tipoFuncion || jugador0.tipoEjercicio;
                            const id = cfg.idFuncion   || jugador0.idFuncion;
                            if (tf) badges.push(<ConfigBadge key="tf" icon="📈" label={tf}/>);
                            if (id) badges.push(<ConfigBadge key="id" icon="🔖" label={`Ejercicio #${id}`}/>);
                        } else if (tipo === 'FUNCIONES') {
                            const te = cfg.tipoEjercicio || jugador0.tipoEjercicio;
                            if (te) badges.push(<ConfigBadge key="te" icon="∫" label={te}/>);
                        } else if (tipo === 'GEOMETRIX' || tipo === 'GEOMETRIX_COMPUESTO') {
                            const modo = inf.modoJuego || jugador0.modo;
                            const conf = inf.configuracion || jugador0.configuracion;
                            if (modo) badges.push(<ConfigBadge key="modo" icon="🎮" label={modo}/>);
                            if (conf) badges.push(<ConfigBadge key="conf" icon="⚙️" label={conf}/>);
                            if (inf.figuraNombre) badges.push(<ConfigBadge key="fig" icon="🏗️" label={inf.figuraNombre}/>);
                        } else if (tipo === 'LENGUA') {
                            if (cfg.tema)      badges.push(<ConfigBadge key="tema" icon="📖" label={cfg.tema}/>);
                            if (cfg.ejercicio) badges.push(<ConfigBadge key="ej" icon="✏️" label={cfg.ejercicio}/>);
                            if (cfg.modo)      badges.push(<ConfigBadge key="modo" icon="🎮" label={cfg.modo}/>);
                            if (cfg.ajustes)   badges.push(<ConfigBadge key="aj" icon="⚙️" label={cfg.ajustes}/>);
                        } else if (tipo === 'PATIO') {
                            if (cfg.juego)     badges.push(<ConfigBadge key="jg" icon="🛝" label={cfg.juego}/>);
                            if (cfg.materia)   badges.push(<ConfigBadge key="mat" icon="📚" label={cfg.materia}/>);
                            if (cfg.curso)     badges.push(<ConfigBadge key="cur" icon="🎒" label={cfg.curso}/>);
                            if (cfg.modo)      badges.push(<ConfigBadge key="modo" icon="🎮" label={cfg.modo}/>);
                            if (cfg.estrellas) badges.push(<ConfigBadge key="est" icon="⭐" label={'⭐'.repeat(cfg.estrellas)}/>);
                        } else if (tipo === 'PERIMETRO_AREA') {
                            const modo = inf.modoJuego || jugador0.modo;
                            const conf = inf.configuracion || jugador0.configuracion;
                            if (modo) badges.push(<ConfigBadge key="modo" icon="🎮" label={modo}/>);
                            if (conf) badges.push(<ConfigBadge key="conf" icon="⚙️" label={conf}/>);
                        }
                        return badges.length > 0 ? (
                            <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:10 }}>{badges}</div>
                        ) : null;
                    })()}
                    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.83rem' }}>
                        <thead>
                            <tr style={{ color:'#95a5a6', fontSize:'0.72rem' }}>
                                <th style={{ textAlign:'left', padding:'4px 6px', fontWeight:600 }}>Jugador</th>
                                {TIPO_LIVE.has(tipo)
                                    ? <>
                                        <th style={{ textAlign:'center', padding:'4px 6px', fontWeight:600, color:'#f1c40f' }}>Puntos</th>
                                        <th style={{ textAlign:'center', padding:'4px 6px', fontWeight:600, color:'#27ae60' }}>✓</th>
                                        <th style={{ textAlign:'center', padding:'4px 6px', fontWeight:600, color:'#e74c3c' }}>✗</th>
                                        <th style={{ textAlign:'center', padding:'4px 6px', fontWeight:600 }}>%</th>
                                    </>
                                    : <>
                                        <th style={{ textAlign:'center', padding:'4px 6px', fontWeight:600 }}>Intentos</th>
                                        <th style={{ textAlign:'center', padding:'4px 6px', fontWeight:600 }}>Aciertos</th>
                                        {jugs.some(j=>j.tiempo!=null) && <th style={{ textAlign:'center', padding:'4px 6px', fontWeight:600, color:'#7f8c8d' }}>⏱ Tiempo</th>}
                                        <th style={{ textAlign:'center', padding:'4px 6px', fontWeight:600 }}>%</th>
                                        <th style={{ padding:'4px 6px' }}></th>
                                    </>
                                }
                            </tr>
                        </thead>
                        <tbody>
                            {jugs.map((j,k)=>(
                                <tr key={k} style={{ borderTop:'1px solid #f8f9fa' }}>
                                    <td style={{ padding:'6px 6px', color:'#2c3e50', fontWeight:600 }}>
                                        <span onClick={()=>onBuscarJugador?.(j.nombre)} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa' }} title="Ver todos sus resultados">{j.nombre}</span>
                                    </td>
                                    {TIPO_LIVE.has(tipo)
                                        ? <>
                                            <td style={{ padding:'6px 6px', textAlign:'center', color:'#e67e22', fontWeight:700 }}>{j.puntos??'—'}</td>
                                            <td style={{ padding:'6px 6px', textAlign:'center', color:'#27ae60', fontWeight:700 }}>{j.aciertos??'—'}</td>
                                            <td style={{ padding:'6px 6px', textAlign:'center', color:'#e74c3c', fontWeight:700 }}>{j.fallos??'—'}</td>
                                            <td style={{ padding:'6px 6px', textAlign:'center' }}>
                                                <span style={{ padding:'2px 7px', borderRadius:12, background:pctBg2(j.precision??j.porcentaje), color:pctColor2(j.precision??j.porcentaje), fontWeight:700, fontSize:'0.78rem' }}>{j.precision??j.porcentaje??'—'}{(j.precision!=null||j.porcentaje!=null)?'%':''}</span>
                                            </td>
                                        </>
                                        : <>
                                            <td style={{ padding:'6px 6px', textAlign:'center', color:'#7f8c8d' }}>{j.intentos??'—'}</td>
                                            <td style={{ padding:'6px 6px', textAlign:'center', color:'#27ae60', fontWeight:700 }}>{j.aciertos??'—'}</td>
                                            {jugs.some(j2=>j2.tiempo!=null) && (
                                                <td style={{ padding:'6px 6px', textAlign:'center', color:'#7f8c8d' }}>{fmtTiempo(j.tiempo)}</td>
                                            )}
                                            <td style={{ padding:'6px 6px', textAlign:'center' }}>
                                                <span style={{ padding:'2px 7px', borderRadius:12, background:pctBg2(j.porcentaje), color:pctColor2(j.porcentaje), fontWeight:700, fontSize:'0.78rem' }}>{j.porcentaje}%</span>
                                            </td>
                                            <td style={{ padding:'6px 6px' }}>
                                                <div style={{ height:6, background:'#ecf0f1', borderRadius:3, overflow:'hidden', minWidth:60 }}>
                                                    <div style={{ height:'100%', width:`${j.porcentaje}%`, background:pctColor2(j.porcentaje), borderRadius:3 }}/>
                                                </div>
                                            </td>
                                        </>
                                    }
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr style={{ borderTop:'2px solid #ecf0f1', fontWeight:700 }}>
                                <td style={{ padding:'6px 6px', color:'#2c3e50', fontSize:'0.78rem' }}>TOTAL</td>
                                <td style={{ padding:'6px 6px', textAlign:'center', color:'#7f8c8d' }}>{totInt||'—'}</td>
                                <td style={{ padding:'6px 6px', textAlign:'center', color:'#27ae60' }}>{totAci}</td>
                                {jugs.some(j=>j.tiempo!=null) && <td/>}
                                <td style={{ padding:'6px 6px', textAlign:'center' }}>
                                    <span style={{ padding:'2px 7px', borderRadius:12, background:pctBg2(pct), color:pctColor2(pct), fontWeight:700, fontSize:'0.78rem' }}>{pct}%</span>
                                </td>
                                <td/>
                            </tr>
                        </tfoot>
                    </table>
                    {/* Desglose por apartados y repaso de respuestas (genérico, cualquier juego) */}
                    <DetalleRespuestasJugadores jugadores={jugs} />
                    {/* Desglose de módulos para ALGEBRA */}
                    {tipo === 'ALGEBRA' && jugs.some(j => j.modulos?.length > 0) && (
                        <div style={{ marginTop:12, padding:'10px 12px', background:'#f8f9fa', borderRadius:10, border:'1px solid #ecf0f1' }}>
                            <div style={{ fontSize:'0.72rem', color:'#7f8c8d', fontWeight:700, letterSpacing:.5, marginBottom:8 }}>DESGLOSE POR MÓDULO</div>
                            {jugs[0].modulos.map((m,i) => (
                                <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'4px 0', borderBottom:'1px solid #ecf0f1', fontSize:'0.82rem' }}>
                                    <span style={{ color:'#2c3e50' }}>{m.nombre}</span>
                                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                                        <span style={{ color:'#7f8c8d' }}>{m.aciertos}/{m.intentos}</span>
                                        <span style={{ padding:'2px 7px', borderRadius:12, background:pctBg2(m.porcentaje), color:pctColor2(m.porcentaje), fontWeight:700, fontSize:'0.75rem' }}>{m.porcentaje}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {/* Detalle de factorización y factor común (ALGEBRA) */}
                    {tipo === 'ALGEBRA' && (jugs[0]?.factorizacion || jugs[0]?.factorComun) && (() => {
                        const F = jugs[0].factorizacion, FC = jugs[0].factorComun;
                        const caja = { marginTop:12, padding:'10px 12px', background:'#f8f9fa', borderRadius:10, border:'1px solid #ecf0f1' };
                        const tit = { fontSize:'0.72rem', color:'#7f8c8d', fontWeight:700, letterSpacing:.5, marginBottom:8 };
                        const chip = (bg, col) => ({ padding:'1px 7px', borderRadius:10, background:bg, color:col, fontSize:'0.72rem', fontWeight:700, whiteSpace:'nowrap' });
                        const ptsColor = p => p >= 8 ? '#27ae60' : p >= 5 ? '#e67e22' : '#e74c3c';
                        const fmtS = s => s >= 60 ? `${Math.floor(s/60)}m ${s%60}s` : `${s}s`;
                        return (<>
                            {F && (
                                <div style={caja}>
                                    <div style={tit}>🧩 FACTORIZACIÓN — DETALLE</div>
                                    <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:8, fontSize:'0.8rem' }}>
                                        <span style={chip('#fef5e7', '#d35400')}>🏅 {F.puntos}/{F.puntosMax} puntos</span>
                                        <span style={chip('#eaf2f8', '#2471a3')}>Media {F.media}/10</span>
                                        <span style={chip('#e8f8f0', '#1e8449')}>✅ {F.perfectos}/{F.ejercicios} sin fallos</span>
                                        <span style={chip('#f4f6f7', '#566573')}>⏱ {fmtS(F.segundosMedios)} por polinomio</span>
                                        {F.puntoDebil && <span style={chip('#fdedec', '#c0392b')}>⚠️ A repasar: {F.puntoDebil}</span>}
                                    </div>
                                    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.78rem', marginBottom:8 }}>
                                        <thead><tr style={{ color:'#7f8c8d' }}>
                                            <th style={{ textAlign:'left', padding:'3px 4px' }}>Paso</th>
                                            <th style={{ padding:'3px 4px' }}>Fallos</th>
                                            <th style={{ padding:'3px 4px' }}>«Ver solución»</th>
                                        </tr></thead>
                                        <tbody>{Object.keys(F.fallos || {}).map(p => (
                                            <tr key={p} style={{ borderTop:'1px solid #ecf0f1' }}>
                                                <td style={{ padding:'3px 4px', color:'#2c3e50' }}>{p}</td>
                                                <td style={{ padding:'3px 4px', textAlign:'center', color: F.fallos[p] ? '#e74c3c' : '#95a5a6', fontWeight:700 }}>{F.fallos[p]}</td>
                                                <td style={{ padding:'3px 4px', textAlign:'center', color: F.ayudas?.[p] ? '#e67e22' : '#95a5a6', fontWeight:700 }}>{F.ayudas?.[p] || 0}</td>
                                            </tr>
                                        ))}</tbody>
                                    </table>
                                    <div style={{ maxHeight:340, overflowY:'auto', display:'flex', flexDirection:'column', gap:6 }}>
                                        {(F.detalle || []).map((e, i) => {
                                            const problemas = Object.keys(e.fallos || {}).filter(p => e.fallos[p] || e.ayudas?.[p]);
                                            return (
                                                <div key={i} style={{ background:'white', border:'1px solid #ecf0f1', borderLeft:`4px solid ${ptsColor(e.puntos)}`, borderRadius:8, padding:'6px 9px', fontSize:'0.78rem' }}>
                                                    <div style={{ display:'flex', justifyContent:'space-between', gap:8, alignItems:'center' }}>
                                                        <span style={{ fontFamily:'Georgia,serif', fontWeight:700, color:'#2c3e50' }}>{e.polinomio}</span>
                                                        <span style={{ ...chip('#f4f6f7', ptsColor(e.puntos)), fontSize:'0.75rem' }}>{e.puntos}/10</span>
                                                    </div>
                                                    <div style={{ fontFamily:'Georgia,serif', color:'#7f8c8d' }}>= {e.factorizacion} · raíces: {e.raices}</div>
                                                    <div style={{ color:'#95a5a6', marginTop:2 }}>{[e.nivel, e.tipo, e.pasos, e.segundos != null && `⏱ ${fmtS(e.segundos)}`, e.pruebasRuffini ? `${e.pruebasRuffini} valores probados` : null, e.hora].filter(Boolean).join(' · ')}</div>
                                                    {problemas.length > 0
                                                        ? <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginTop:4 }}>{problemas.map(p => (
                                                            <span key={p} style={chip('#fdedec', '#c0392b')}>{p}: {[e.fallos[p] && `${e.fallos[p]} fallo${e.fallos[p] > 1 ? 's' : ''}`, e.ayudas?.[p] && `${e.ayudas[p]} ayuda${e.ayudas[p] > 1 ? 's' : ''}`].filter(Boolean).join(', ')}</span>
                                                        ))}</div>
                                                        : <div style={{ color:'#27ae60', fontWeight:700, marginTop:2 }}>✓ Sin fallos ni ayudas</div>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div style={{ fontSize:'0.7rem', color:'#95a5a6', marginTop:6 }}>Puntuación: 10 por polinomio, −2 por cada fallo y −3 por cada «Ver solución».</div>
                                </div>
                            )}
                            {FC && (
                                <div style={caja}>
                                    <div style={tit}>🧲 FACTOR COMÚN — {FC.aciertos}/{FC.ejercicios} CORRECTOS</div>
                                    <div style={{ maxHeight:240, overflowY:'auto' }}>
                                        {(FC.detalle || []).map((e, i) => (
                                            <div key={i} style={{ padding:'4px 0', borderBottom:'1px solid #ecf0f1', fontSize:'0.78rem' }}>
                                                <span style={{ fontWeight:700, color: e.ok ? '#27ae60' : '#e74c3c' }}>{e.ok ? '✓' : '✗'}</span>{' '}
                                                <span style={{ fontFamily:'Georgia,serif', color:'#2c3e50', fontWeight:700 }}>{e.polinomio}</span>
                                                {!e.ok && <div style={{ color:'#7f8c8d', paddingLeft:16 }}>Respondió {e.respuesta} · correcto: {e.correcta}{e.error ? ` — ${e.error}` : ''}</div>}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>);
                    })()}
                    {/* Problemas de Álgebra: fórmulas de otras materias + áreas/perímetros con polinomios */}
                    {tipo === 'ALGEBRA' && jugs[0]?.problemasAlgebra && (() => {
                        const { formulas: FO, geometria: GE } = jugs[0].problemasAlgebra;
                        const caja = { marginTop:12, padding:'10px 12px', background:'#f8f9fa', borderRadius:10, border:'1px solid #ecf0f1' };
                        const tit = { fontSize:'0.72rem', color:'#7f8c8d', fontWeight:700, letterSpacing:.5, marginBottom:8 };
                        const chip = (bg, col) => ({ padding:'1px 7px', borderRadius:10, background:bg, color:col, fontSize:'0.72rem', fontWeight:700, whiteSpace:'nowrap' });
                        return (<>
                            {FO && (
                                <div style={caja}>
                                    <div style={tit}>🧪 FÓRMULAS — {FO.aciertos}/{FO.ejercicios} CORRECTAS{FO.pistas ? ` · ${FO.pistas} con pista` : ''}</div>
                                    <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:8 }}>
                                        {Object.entries(FO.porMateria || {}).map(([m, d]) => <span key={m} style={chip('#eaf2f8', '#2471a3')}>{m}: {d.aciertos}/{d.ejercicios}</span>)}
                                    </div>
                                    <div style={{ maxHeight:260, overflowY:'auto' }}>
                                        {(FO.detalle || []).map((e, i) => (
                                            <div key={i} style={{ padding:'4px 0', borderBottom:'1px solid #ecf0f1', fontSize:'0.78rem' }}>
                                                <span style={{ fontWeight:700, color: e.ok ? '#27ae60' : '#e74c3c' }}>{e.ok ? '✓' : '✗'}</span>{' '}
                                                <b style={{ color:'#2c3e50' }}>{e.formula}</b> <span style={{ color:'#95a5a6' }}>({e.materia}{e.despejar ? ' · despejar' : ''}{e.pista ? ' · 💡 pista' : ''})</span>
                                                <div style={{ color:'#7f8c8d', paddingLeft:16, fontFamily:'Georgia,serif' }}>{e.pregunta} → respondió {e.respuesta}{!e.ok ? ` · correcto: ${e.correcta}` : ''}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {GE && (
                                <div style={caja}>
                                    <div style={tit}>📐 ÁREAS Y PERÍMETROS CON POLINOMIOS — {GE.aciertos}/{GE.total} RESPUESTAS · {GE.perfectos}/{GE.ejercicios} FIGURAS PERFECTAS</div>
                                    <div style={{ maxHeight:280, overflowY:'auto', display:'flex', flexDirection:'column', gap:6 }}>
                                        {(GE.detalle || []).map((e, i) => (
                                            <div key={i} style={{ background:'white', border:'1px solid #ecf0f1', borderLeft:`4px solid ${e.ok ? '#27ae60' : '#e67e22'}`, borderRadius:8, padding:'6px 9px', fontSize:'0.78rem' }}>
                                                <div style={{ display:'flex', justifyContent:'space-between', gap:8 }}>
                                                    <b style={{ color:'#2c3e50' }}>{e.figura}</b>
                                                    <span style={chip('#f4f6f7', e.ok ? '#27ae60' : '#e67e22')}>{e.aciertos}/{e.total}</span>
                                                </div>
                                                <div style={{ color:'#7f8c8d', fontFamily:'Georgia,serif' }}>{e.lados}</div>
                                                {(e.preguntas || []).filter(q => !q.ok).map((q, j) => (
                                                    <div key={j} style={{ color:'#c0392b', fontFamily:'Georgia,serif' }}>✗ {q.p} respondió {q.resp} · correcto: {q.correcta}</div>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>);
                    })()}
                    {/* Detalle ampliado: Geometrix y Perímetro y Área (máximo feedback) */}
                    {(tipo === 'GEOMETRIX' || tipo === 'GEOMETRIX_COMPUESTO' || tipo === 'PERIMETRO_AREA') && (() => {
                        const j0 = jugs[0] || {};
                        const filas = [];
                        if (j0.puntos != null) filas.push(['🏅 Puntos', String(j0.puntos)]);
                        if ((j0.aciertos != null) && (j0.total != null)) filas.push(['✅ Resueltas', `${j0.aciertos} / ${j0.total}`]);
                        const modo = inf.modoJuego || j0.modo;
                        if (modo) filas.push(['🎮 Modo', modo]);
                        if (j0.reto) filas.push(['🎯 Reto', j0.reto]);
                        const conf = inf.configuracion || j0.configuracion;
                        if (conf) filas.push(['⚙️ Configuración', conf]);
                        if (tipo === 'GEOMETRIX_COMPUESTO') {
                            if (inf.figuraNombre) filas.push(['🏗️ Figura', inf.figuraNombre]);
                            const ao = inf.areaOk ?? j0.areaOk;
                            const vo = inf.volumenOk ?? j0.volumenOk;
                            if (ao != null) filas.push(['📐 Área', ao ? '✅ Correcta' : '❌ Incorrecta']);
                            if (vo != null) filas.push(['🧊 Volumen', vo ? '✅ Correcto' : '❌ Incorrecto']);
                        }
                        if (!filas.length) return null;
                        return (
                            <div style={{ marginTop:12, padding:'10px 12px', background:'#f8f9fa', borderRadius:10, border:'1px solid #ecf0f1' }}>
                                <div style={{ fontSize:'0.72rem', color:'#7f8c8d', fontWeight:700, letterSpacing:.5, marginBottom:8 }}>DETALLE DE LA PARTIDA</div>
                                {filas.map(([k,v],i)=>(
                                    <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:10, padding:'4px 0', borderBottom: i<filas.length-1 ? '1px solid #ecf0f1' : 'none', fontSize:'0.82rem' }}>
                                        <span style={{ color:'#7f8c8d' }}>{k}</span>
                                        <span style={{ color:'#2c3e50', fontWeight:600, textAlign:'right' }}>{v}</span>
                                    </div>
                                ))}
                            </div>
                        );
                    })()}
                </div>
            )}
        </div>
    );
};

// ─── Tarjeta especial para Bloques OAOA (Cálculo Primaria) ──────────────────
// ─── Tarjeta especial para Fútbol Quizz (Rojo vs Azul) ───────────────────────
const FutbolQuizzCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const jugadores = inf.jugadores || [];
    const rojo = jugadores.find(j => j.equipo === 'Rojo') || jugadores[0] || {};
    const azul = jugadores.find(j => j.equipo === 'Azul') || jugadores[1] || {};
    const hojas = Array.isArray(inf.hojas) ? inf.hojas : (inf.hojas ? [inf.hojas] : []);

    const Equipo = ({ j, color, bg }) => {
        const esGana = j.ganador;
        return (
            <div style={{ flex:1, minWidth:120, background: esGana ? bg : '#f8f9fa', border:`1.5px solid ${esGana ? color : '#e8e8e8'}`, borderRadius:10, padding:'8px 10px' }}>
                <div style={{ fontWeight:700, color, fontSize:'0.85rem', display:'flex', alignItems:'center', gap:4 }}>
                    {esGana && '🏆'}
                    <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa' }}>{j.nombre || '—'}</span>
                </div>
                <div style={{ display:'flex', gap:8, marginTop:4, fontSize:'0.78rem', fontWeight:700, flexWrap:'wrap' }}>
                    <span style={{ color:'#2c3e50' }}>⚽ {j.goles ?? 0}</span>
                    <span style={{ color:'#27ae60' }}>✓ {j.aciertos ?? 0}</span>
                    <span style={{ color:'#e74c3c' }}>✗ {j.fallos ?? 0}</span>
                    {(j.intentos > 0) && <span style={{ color:'#7f8c8d' }}>{j.porcentaje ?? 0}%</span>}
                </div>
            </div>
        );
    };

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                    {modoSeleccion && (
                        <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                    )}
                    <span style={{ fontSize:'1.4rem' }}>⚽</span>
                    <div style={{ flex:1, minWidth:120 }}>
                        <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                            Fútbol Quizz
                            {inf.ganador && <span style={{ marginLeft:8, fontWeight:400, color:'#27ae60', fontSize:'0.8rem' }}>🏆 {inf.ganador}</span>}
                        </div>
                        <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1, display:'flex', alignItems:'center', gap:4, flexWrap:'wrap' }}>
                            <Clock size={10}/>{fmtFecha(inf.fecha)}
                            {(rojo.curso || azul.curso) && <span style={{ color:'#aaa' }}>· {rojo.curso || azul.curso}</span>}
                        </div>
                    </div>
                    {!modoSeleccion && (
                        <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe">
                            <Trash2 size={13}/>
                        </button>
                    )}
                </div>

                {/* Marcador por equipos */}
                <div style={{ display:'flex', gap:8, marginTop:10 }}>
                    <Equipo j={rojo} color="#e74c3c" bg="#fdecea" />
                    <Equipo j={azul} color="#2980b9" bg="#eaf2fb" />
                </div>

                {/* Recurso y hojas */}
                {(inf.recursoTitulo || hojas.length > 0) && (
                    <div style={{ marginTop:8, fontSize:'0.74rem', color:'#7f8c8d', display:'flex', flexDirection:'column', gap:2 }}>
                        {inf.recursoTitulo && <span>📚 {inf.recursoTitulo}</span>}
                        {hojas.length > 0 && <span>📄 {hojas.join(', ')}</span>}
                    </div>
                )}
            </div>
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const OAOACard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const sumas  = j.sumas  || { aciertos: 0, intentos: 0 };
    const restas = j.restas || { aciertos: 0, intentos: 0 };
    const pctSumas  = sumas.intentos  > 0 ? Math.round((sumas.aciertos  / sumas.intentos)  * 100) : 0;
    const pctRestas = restas.intentos > 0 ? Math.round((restas.aciertos / restas.intentos) * 100) : 0;
    const pctTotal  = j.porcentaje ?? (j.intentos > 0 ? Math.round((j.aciertos / j.intentos) * 100) : 0);
    const pctColor  = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';

    // Recopilatorio del Método OAOA completo (informes nuevos; los antiguos no lo traen)
    const o = j.oaoa || null;
    const estrategias = (o && Array.isArray(o.estrategias)) ? o.estrategias : [];
    const combinaciones = (o && Array.isArray(o.monstruo?.combinaciones)) ? o.monstruo.combinaciones : [];
    const estimaciones = (o && Array.isArray(o.estimacion?.detalle)) ? o.estimacion.detalle : [];
    const precios = (o && Array.isArray(o.precios?.detalle)) ? o.precios.detalle : [];
    const [verDetalle, setVerDetalle] = useState(false);

    const Chip = ({ bg, color, children }) => (
        <span style={{ padding:'2px 8px', borderRadius:20, background:bg, color, fontWeight:700, fontSize:'0.78rem' }}>{children}</span>
    );

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8', transition:'border 0.1s' }}>
            {/* Cabecera */}
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>🧮</span>
                <div style={{ flex:1, minWidth:100 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        {o ? 'Método OAOA' : 'Bloques OAOA'}
                        <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.8rem' }}>Cálculo Primaria</span>
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso  && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                {/* Badges sumas / restas */}
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                    {sumas.intentos > 0 && (
                        <span style={{ padding:'2px 8px', borderRadius:20, background:'#fff3e0', color:'#FF6B35', fontWeight:700, fontSize:'0.78rem' }}>
                            ➕ {sumas.aciertos}/{sumas.intentos} ({pctSumas}%)
                        </span>
                    )}
                    {restas.intentos > 0 && (
                        <span style={{ padding:'2px 8px', borderRadius:20, background:'#fce4ec', color:'#E91E63', fontWeight:700, fontSize:'0.78rem' }}>
                            ➖ {restas.aciertos}/{restas.intentos} ({pctRestas}%)
                        </span>
                    )}
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color: pctColor(pctTotal) }}>
                        Total {pctTotal}%
                    </span>
                </div>
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe">
                        <Trash2 size={13}/>
                    </button>
                )}
            </div>

            {/* Recopilatorio de las demás actividades del Método OAOA */}
            {o && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'9px 15px' }}>
                    <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                        <Chip bg="#eef2ff" color="#4F46E5">👾 {o.monstruo?.total ?? combinaciones.length} descomposiciones</Chip>
                        <Chip bg="#e0f2fe" color="#0284C7">🎯 {o.retos?.superados ?? 0} retos</Chip>
                        <Chip bg="#e8f5e9" color="#059669">➖ {o.restasReg?.resueltas ?? 0}/{o.restasReg?.intentos ?? 0} regletas</Chip>
                        <Chip bg="#e8f5e9" color="#059669">📐 {o.geoplano?.correctas ?? 0}/{o.geoplano?.intentos ?? 0} figuras</Chip>
                        {(o.estimacion?.realizadas > 0) && (
                            <Chip bg="#fce7f3" color="#DB2777">📏 {o.estimacion.realizadas} estimaciones · media {o.estimacion.notaMedia}/100</Chip>
                        )}
                        {(o.precios?.realizadas > 0) && (
                            <Chip bg="#fce7f3" color="#DB2777">🛒 {o.precios.realizadas} precios · media {o.precios.notaMedia}/100 · {o.precios.totalesAcertados ?? 0} totales ✓</Chip>
                        )}
                        <Chip bg="#fff8e1" color="#B45309">💡 {estrategias.length} estrategias</Chip>
                        {(estrategias.length > 0 || combinaciones.length > 0 || estimaciones.length > 0 || precios.length > 0) && (
                            <button
                                onClick={e=>{e.stopPropagation();setVerDetalle(v=>!v);}}
                                style={{ marginLeft:'auto', padding:'2px 9px', borderRadius:20, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.75rem', fontWeight:600, color:'#7f8c8d' }}
                            >
                                {verDetalle ? 'Ocultar' : 'Ver detalle'}
                            </button>
                        )}
                    </div>

                    {verDetalle && (
                        <div style={{ marginTop:9, display:'flex', flexDirection:'column', gap:9 }}>
                            {estrategias.length > 0 && (
                                <div>
                                    <div style={{ fontSize:'0.72rem', fontWeight:700, color:'#B45309', marginBottom:4 }}>💡 CÓMO LO HA PENSADO</div>
                                    {estrategias.map((e, i) => (
                                        <div key={`oaoa-est-${i}`} style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:9, padding:'6px 9px', marginBottom:4 }}>
                                            <div style={{ fontSize:'0.78rem', fontWeight:700, color:'#92400e' }}>{e.expr}</div>
                                            <div style={{ fontSize:'0.8rem', color:'#334155', lineHeight:1.4, whiteSpace:'pre-wrap' }}>{e.texto}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {estimaciones.length > 0 && (
                                <div>
                                    <div style={{ fontSize:'0.72rem', fontWeight:700, color:'#DB2777', marginBottom:4 }}>📏 ESTIMACIONES DE TAMAÑO</div>
                                    <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                                        {estimaciones.map((e, i) => (
                                            <span key={`oaoa-est-${i}`} style={{
                                                background: e.nota >= 70 ? '#e8f5e9' : e.nota >= 40 ? '#fff8e1' : '#fdecea',
                                                color:      e.nota >= 70 ? '#166534' : e.nota >= 40 ? '#92400e' : '#c0392b',
                                                border:'1px solid rgba(0,0,0,0.08)', borderRadius:8, padding:'2px 7px', fontSize:'0.75rem', fontWeight:700
                                            }}>{e.objeto}: {e.nota}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {precios.length > 0 && (
                                <div>
                                    <div style={{ fontSize:'0.72rem', fontWeight:700, color:'#DB2777', marginBottom:4 }}>🛒 ESTIMACIÓN DE PRECIOS</div>
                                    <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                                        {precios.map((p, i) => (
                                            <span key={`oaoa-pre-${i}`} style={{
                                                background: p.nota >= 70 ? '#e8f5e9' : p.nota >= 40 ? '#fff8e1' : '#fdecea',
                                                color:      p.nota >= 70 ? '#166534' : p.nota >= 40 ? '#92400e' : '#c0392b',
                                                border:'1px solid rgba(0,0,0,0.08)', borderRadius:8, padding:'2px 7px', fontSize:'0.75rem', fontWeight:700
                                            }}>{p.articulo}: {p.nota} · total {p.acertoCompra ? '✓' : '✗'}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {combinaciones.length > 0 && (
                                <div>
                                    <div style={{ fontSize:'0.72rem', fontWeight:700, color:'#4F46E5', marginBottom:4 }}>👾 DESCOMPOSICIONES DESCUBIERTAS</div>
                                    <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                                        {combinaciones.map((c, i) => (
                                            <span key={`oaoa-comb-${i}`} style={{ background:'#eef2ff', color:'#3730a3', border:'1px solid #c7d2fe', borderRadius:8, padding:'2px 7px', fontSize:'0.75rem', fontWeight:700 }}>{c}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// ─── Tarjeta especial para Línea del Tiempo ──────────────────────────────────
// ─── Tarjeta especial para Bunker Quiz ───────────────────────────────────────
// === LUZ ROJA · LUZ VERDE (juego del calamar) ===
// Money Board: concurso de tablero por equipos. El informe trae la clasificación.
const MoneyBoardCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const equipos = [...(inf.jugadores || [])].sort((a, b) => (b.puntos ?? 0) - (a.puntos ?? 0));
    const ganador = equipos[0] || {};
    const medallas = ['🥇', '🥈', '🥉'];
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const curso = equipos.find(e => e.curso)?.curso || '';

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>💰</span>
                <div style={{ flex:1, minWidth:120 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        {inf.recursoTitulo || 'Money Board'}
                        <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.78rem' }}>{equipos.length} equipos</span>
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {ganador.nombre && <> · 🏆 <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(ganador.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{ganador.nombre}</span></>}
                        {curso && <span style={{ marginLeft:5, color:'#aaa' }}>({curso})</span>}
                    </div>
                    {Array.isArray(inf.categorias) && inf.categorias.length > 0 && (
                        <div style={{ fontSize:'0.72rem', color:'#b0b8bf', marginTop:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                            {inf.categorias.join(' · ')}
                        </div>
                    )}
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#fff8e1', fontWeight:800, fontSize:'0.8rem', color:'#b8860b' }}>
                    ${ganador.puntos ?? 0}
                </span>
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setAbierto(a=>!a);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', color:'#7f8c8d', flexShrink:0 }} title="Ver clasificación">
                        {abierto ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                    </button>
                )}
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe">
                        <Trash2 size={13}/>
                    </button>
                )}
            </div>
            {abierto && (
                <div style={{ borderTop:'1px solid #eee', padding:'11px 15px', background:'#fafafa' }}>
                    {equipos.map((e, i) => (
                        <div key={i} style={{ display:'flex', alignItems:'center', gap:9, padding:'6px 9px', marginBottom:4, background: i===0 ? '#fff8e1' : 'white', borderRadius:7, border:'1px solid #eee' }}>
                            <span style={{ width:24, fontSize:'0.95rem' }}>{medallas[i] || `#${i+1}`}</span>
                            <span style={{ flex:1, fontWeight:600, color:'#2c3e50', fontSize:'0.85rem' }}>{e.nombre}</span>
                            <span style={{ padding:'1px 7px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.75rem', color:'#27ae60' }}>✓ {e.aciertos ?? 0}</span>
                            <span style={{ padding:'1px 7px', borderRadius:20, background:'#fdecea', fontWeight:700, fontSize:'0.75rem', color:'#e74c3c' }}>✗ {e.fallos ?? 0}</span>
                            <span style={{ padding:'1px 7px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.75rem', color:pctColor(e.porcentaje ?? 0) }}>{e.porcentaje ?? 0}%</span>
                            <b style={{ minWidth:52, textAlign:'right', color:'#b8860b', fontSize:'0.85rem' }}>${e.puntos ?? 0}</b>
                        </div>
                    ))}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const CalamarCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const intentos = j.intentos ?? ((j.aciertos ?? 0) + (j.fallos ?? 0));
    const pct = j.porcentaje ?? (intentos > 0 ? Math.round(((j.aciertos ?? 0) / intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const acertadas = j.acertadas || [];
    const falladas = j.falladas || [];
    const hayDetalle = acertadas.length > 0 || falladas.length > 0;

    const bloque = (titulo, items, color, bg) => items.length > 0 && (
        <div style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: '0.78rem', color, marginBottom: 4 }}>{titulo} ({items.length})</div>
            {items.map((r, i) => (
                <div key={i} style={{ background: bg, borderRadius: 7, padding: '6px 9px', marginBottom: 4 }}>
                    <div style={{ fontSize: '0.82rem', color: '#2c3e50', fontWeight: 600 }}>{r.enunciado}</div>
                    <div style={{ fontSize: '0.75rem', color: '#7f8c8d' }}>
                        Respondió: <b style={{ color }}>{r.dada || '—'}</b>
                        {r.correcta && <> · Correcta: <b style={{ color: '#27ae60' }}>{r.correcta}</b></>}
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>🦑</span>
                <div style={{ flex:1, minWidth:100 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        {inf.recursoTitulo || 'Luz roja · Luz verde'}
                        {inf.modalidad && <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.78rem' }}>{inf.modalidad}</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos ?? 0}</span>
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#fdecea', fontWeight:700, fontSize:'0.78rem', color:'#e74c3c' }}>✗ {j.fallos ?? 0}</span>
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                    {j.meta != null && (
                        <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3e8ff', fontWeight:700, fontSize:'0.78rem', color:'#7c3aed' }}>Paso {j.pasos ?? 0}/{j.meta}</span>
                    )}
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontSize:'0.74rem', color:'#7f8c8d' }}>
                        {j.completado ? '🏆 Llegó a la meta' : j.eliminado ? '💀 Eliminado (luz roja)' : '⏹ Sin terminar'}
                    </span>
                </div>
                {hayDetalle && !modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setAbierto(a=>!a);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', color:'#7f8c8d', flexShrink:0 }} title="Ver preguntas">
                        {abierto ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                    </button>
                )}
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe">
                        <Trash2 size={13}/>
                    </button>
                )}
            </div>
            {abierto && hayDetalle && (
                <div style={{ borderTop:'1px solid #eee', padding:'11px 15px', background:'#fafafa' }}>
                    {bloque('✓ Preguntas acertadas', acertadas, '#27ae60', '#eefaf0')}
                    {bloque('✗ Preguntas falladas', falladas, '#e74c3c', '#fdecea')}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// Invasión Pi (arcade 1-4 jugadores): un informe por jugador, con puntos, nivel y preguntas falladas.
const InvasoresCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const intentos = j.intentos ?? ((j.aciertos ?? 0) + (j.fallos ?? 0));
    const pct = j.porcentaje ?? (intentos > 0 ? Math.round(((j.aciertos ?? 0) / intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const acertadas = j.acertadas || [];
    const falladas = j.falladas || [];
    const hayDetalle = acertadas.length > 0 || falladas.length > 0;
    const variante = j.variante === 'FILTRO' ? '🛸 Filtro de respuestas' : '⌨️ Dispara al responder';
    const chip = (txt, color = '#7f8c8d', bg = '#f3f4f6') => <span style={{ padding:'2px 8px', borderRadius:20, background:bg, fontSize:'0.76rem', color, fontWeight:700 }}>{txt}</span>;

    const bloque = (titulo, items, color, bg) => items.length > 0 && (
        <div style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: '0.78rem', color, marginBottom: 4 }}>{titulo} ({items.length})</div>
            {items.map((r, i) => (
                <div key={i} style={{ background: bg, borderRadius: 7, padding: '6px 9px', marginBottom: 4 }}>
                    <div style={{ fontSize: '0.82rem', color: '#2c3e50', fontWeight: 600 }}>{r.enunciado}</div>
                    <div style={{ fontSize: '0.75rem', color: '#7f8c8d' }}>
                        Respondió: <b style={{ color }}>{r.dada || '—'}</b>
                        {r.correcta && <> · Correcta: <b style={{ color: '#27ae60' }}>{r.correcta}</b></>}
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>}
                <span style={{ fontSize:'1.4rem' }}>👾</span>
                <div style={{ flex:1, minWidth:120 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        {inf.recursoTitulo || 'Invasión Pi'}
                        {inf.modalidad && <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.78rem' }}>{inf.modalidad}</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                    {chip(`✓ ${j.aciertos ?? 0}`, '#27ae60', '#e8f5e9')}
                    {chip(`✗ ${j.fallos ?? 0}`, '#e74c3c', '#fdecea')}
                    {chip(`${pct}%`, pctColor(pct))}
                    {j.puntos != null && chip(`${j.puntos} pts`, '#0e7490', '#e0f7fa')}
                    {j.nivel != null && chip(`Nivel ${j.nivel}`, '#7c3aed', '#f3e8ff')}
                    {j.posicion && chip(`${j.posicion}º puesto`, '#b45309', '#fef3c7')}
                    {chip(variante)}
                </div>
                {hayDetalle && !modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setAbierto(a=>!a);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', color:'#7f8c8d', flexShrink:0 }} title="Ver preguntas">
                        {abierto ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                    </button>
                )}
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe"><Trash2 size={13}/></button>
                )}
            </div>
            {abierto && hayDetalle && (
                <div style={{ borderTop:'1px solid #eee', padding:'11px 15px', background:'#fafafa' }}>
                    {bloque('✗ Preguntas falladas', falladas, '#e74c3c', '#fdecea')}
                    {bloque('✓ Preguntas acertadas', acertadas, '#27ae60', '#eefaf0')}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// Cuerpo humano 3D: juego «¿Dónde está?» (huesos, músculos u órganos).
const CuerpoHumanoCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const pct = j.porcentaje ?? (j.intentos > 0 ? Math.round(((j.aciertos ?? 0) / j.intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const resultados = j.resultados || [];
    const chip = (txt, color = '#7f8c8d', bg = '#f3f4f6') => <span style={{ padding:'2px 8px', borderRadius:20, background:bg, fontSize:'0.76rem', color, fontWeight:700 }}>{txt}</span>;
    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>}
                <span style={{ fontSize:'1.4rem' }}>🦴</span>
                <div style={{ flex:1, minWidth:120 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>Cuerpo humano 3D · {inf.recursoTitulo || '¿Dónde está?'}</div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                    {chip(`✓ ${j.aciertos ?? 0}/${j.intentos ?? 0}`, '#27ae60', '#e8f5e9')}
                    {chip(`${pct}%`, pctColor(pct))}
                    {j.toquesErroneos != null && chip(`${j.toquesErroneos} toques erróneos`, '#e74c3c', '#fdecea')}
                </div>
                {resultados.length > 0 && !modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setAbierto(a=>!a);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', color:'#7f8c8d', flexShrink:0 }} title="Ver preguntas">
                        {abierto ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                    </button>
                )}
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe"><Trash2 size={13}/></button>
                )}
            </div>
            {abierto && resultados.length > 0 && (
                <div style={{ borderTop:'1px solid #eee', padding:'10px 15px', background:'#fafafa', display:'flex', flexDirection:'column', gap:4 }}>
                    {resultados.map((r, i) => (
                        <div key={i} style={{ background: r.acierto ? '#eefaf0' : '#fdecea', borderRadius:7, padding:'5px 9px', fontSize:'0.8rem', color:'#2c3e50' }}>
                            {r.acierto ? '✓' : '✗'} <b>{r.pregunta}</b>
                            {r.intentos > 1 && <span style={{ color:'#7f8c8d' }}> · {r.intentos} intentos</span>}
                            {r.tocados && <div style={{ fontSize:'0.74rem', color:'#c0392b' }}>Tocó antes: {r.tocados}</div>}
                        </div>
                    ))}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// Ovni Abducción: individual o duelo en pantalla dividida (1-2 jugadores por informe).
// Simulador de conducción: test teórico (fallos) o conducción (infracciones por gravedad)
const ConduccionCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const test = /Test/.test(inf.modalidad || '');
    const chip = (txt, color = '#7f8c8d', bg = '#f3f4f6') => <span style={{ padding:'2px 8px', borderRadius:20, background:bg, fontSize:'0.72rem', color, fontWeight:600 }}>{txt}</span>;
    const COLOR = { eliminatoria:'#e74c3c', deficiente:'#e67e22', leve:'#b7950b' };
    const detalle = test ? (j.fallosLista || []) : (j.faltasLista || []);
    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'flex-start', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>}
                <span style={{ fontSize:'1.4rem' }}>🚗</span>
                <div style={{ flex:1, minWidth:180 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>Simulador de conducción <span style={{ marginLeft:6, fontWeight:400, color:'#7f8c8d', fontSize:'0.78rem' }}>{inf.modalidad}</span></div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                    <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginTop:6 }}>
                        {j.apto === true && chip('✅ APTO', '#27ae60', '#e8f5e9')}
                        {j.apto === false && chip('❌ NO APTO', '#e74c3c', '#fdecea')}
                        {test && chip(`✓ ${j.aciertos ?? 0}/${j.intentos ?? 0}`, '#27ae60', '#e8f5e9')}
                        {test && chip(`✗ ${(j.intentos ?? 0) - (j.aciertos ?? 0)} fallos`, '#e74c3c', '#fdecea')}
                        {!test && chip(`Eliminatorias: ${j.eliminatorias ?? 0}`, COLOR.eliminatoria, '#fdecea')}
                        {!test && chip(`Deficientes: ${j.deficientes ?? 0}`, COLOR.deficiente, '#fff3e0')}
                        {!test && chip(`Leves: ${j.leves ?? 0}`, COLOR.leve, '#fffde7')}
                        {!test && j.recorrido != null && chip(`${j.recorrido} m · ${Math.round((j.tiempo || 0) / 60)} min`)}
                        {!test && j.completado === false && inf.modalidad === 'Examen práctico' && chip('Ruta sin terminar')}
                    </div>
                </div>
                {detalle.length > 0 && !modoSeleccion && <button onClick={e=>{e.stopPropagation();setAbierto(a=>!a);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', color:'#7f8c8d' }}>{abierto ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}</button>}
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            {abierto && (
                <div style={{ borderTop:'1px solid #eee', padding:'10px 15px', fontSize:'0.8rem', display:'flex', flexDirection:'column', gap:5 }}>
                    {test ? detalle.map((f, i) => (
                        <div key={i}><b>{f.pregunta}</b>{f.senal ? <span style={{ color:'#95a5a6' }}> (señal {f.senal})</span> : null}<br/><span style={{ color:'#e74c3c' }}>✗ {f.respuesta || 'sin responder'}</span> · <span style={{ color:'#27ae60' }}>✓ {f.correcta}</span></div>
                    )) : detalle.map((f, i) => (
                        <div key={i} style={{ borderLeft:`4px solid ${COLOR[f.gravedad] || '#ccc'}`, paddingLeft:8 }}>{f.texto}{f.extra ? <span style={{ color:'#95a5a6' }}> · {f.extra}</span> : null} <span style={{ color:'#95a5a6' }}>· {f.gravedad} · min {Math.floor((f.t || 0) / 60)}</span></div>
                    ))}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const OvniCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const jugadores = inf.jugadores || [];
    const cfg = inf.config || {};
    const duo = jugadores.length === 2;
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const hayDetalle = jugadores.some(j => (j.aciertosLista || []).length || (j.fallosLista || []).length);
    const ANIMO = { tranquilos: 'animales tranquilos', normal: 'animales normales', nerviosos: 'animales asustadizos' };
    const chip = (txt, color = '#7f8c8d', bg = '#f3f4f6') => <span style={{ padding:'2px 8px', borderRadius:20, background:bg, fontSize:'0.72rem', color, fontWeight:600 }}>{txt}</span>;

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'flex-start', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>🛸</span>
                <div style={{ flex:1, minWidth:180 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        Ovni Abducción · {inf.recursoTitulo || cfg.contenido || ''}
                        {inf.modalidad && <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.78rem' }}>{inf.modalidad}</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {jugadores[0]?.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({jugadores[0].curso})</span>}
                    </div>
                    <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginTop:6 }}>
                        {cfg.materia && chip(cfg.materia, '#c2410c', '#fff7ed')}
                        {cfg.nivel && chip(cfg.nivel === 'eso' ? 'ESO' : 'Primaria', '#7c3aed', '#f3e8ff')}
                        {cfg.rondas && chip(`${cfg.rondas} rondas`)}
                        {cfg.animo && chip(ANIMO[cfg.animo] || cfg.animo)}
                        {(cfg.tipos || cfg.categorias || []).length > 0 && chip((cfg.tipos || cfg.categorias).join(' · '), '#0e7490', '#ecfeff')}
                    </div>
                    {/* una fila por jugador */}
                    <div style={{ display:'flex', flexDirection:'column', gap:5, marginTop:8 }}>
                        {jugadores.map((j, i) => {
                            const intentos = j.intentos ?? ((j.aciertos ?? 0) + (j.fallos ?? 0));
                            const pct = j.porcentaje ?? (intentos > 0 ? Math.round(((j.aciertos ?? 0) / intentos) * 100) : 0);
                            return (
                                <div key={i} style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
                                    {duo && <span style={{ width:10, height:10, borderRadius:'50%', background: i ? '#ff4fd8' : '#00c2b8', display:'inline-block' }}/>}
                                    {j.nombre && <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50', fontSize:'0.84rem' }}>{j.nombre}</span>}
                                    {chip(`✓ ${j.aciertos ?? 0}`, '#27ae60', '#e8f5e9')}
                                    {chip(`✗ ${j.fallos ?? 0}`, '#e74c3c', '#fdecea')}
                                    {chip(`${pct}%`, pctColor(pct))}
                                    {duo && chip(`${j.puntos ?? 0} pts`, '#1565C0', '#e3f2fd')}
                                    {duo && j.resultadoDuelo && chip(j.resultadoDuelo === 'gana' ? '🏆 Gana' : j.resultadoDuelo === 'empate' ? '🤝 Empate' : 'Pierde')}
                                    {!duo && chip(j.ganado ? `🏁 Completó ${j.totalRondas ?? ''} rondas` : `💥 Sin vidas en la ronda ${(j.rondasCompletadas ?? 0) + 1}`)}
                                </div>
                            );
                        })}
                    </div>
                </div>
                {hayDetalle && !modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setAbierto(a=>!a);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', color:'#7f8c8d', flexShrink:0 }} title="Ver detalle">
                        {abierto ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                    </button>
                )}
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe">
                        <Trash2 size={13}/>
                    </button>
                )}
            </div>
            {abierto && hayDetalle && (
                <div style={{ borderTop:'1px solid #eee', padding:'11px 15px', background:'#fafafa', display:'grid', gridTemplateColumns: duo ? 'repeat(auto-fit, minmax(240px, 1fr))' : '1fr', gap:14 }}>
                    {jugadores.map((j, i) => (
                        <div key={i}>
                            {duo && <div style={{ fontWeight:700, fontSize:'0.82rem', color:'#2c3e50', marginBottom:6 }}>{j.nombre}</div>}
                            {(j.fallosLista || []).length > 0 && (
                                <div style={{ marginBottom:10 }}>
                                    <div style={{ fontWeight:700, fontSize:'0.78rem', color:'#e74c3c', marginBottom:4 }}>✗ Errores ({j.fallosLista.length})</div>
                                    {j.fallosLista.map((f, k) => (
                                        <div key={k} style={{ background:'#fdecea', borderRadius:7, padding:'5px 9px', marginBottom:4, fontSize:'0.8rem', color:'#2c3e50' }}>
                                            <b>{f.palabra}</b> <span style={{ color:'#7f8c8d' }}>(buscaba {f.buscabas})</span>
                                            {f.explicacion && <div style={{ fontSize:'0.74rem', color:'#c0392b' }}>{f.explicacion}</div>}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {(j.aciertosLista || []).length > 0 && (
                                <div>
                                    <div style={{ fontWeight:700, fontSize:'0.78rem', color:'#27ae60', marginBottom:4 }}>✓ Aciertos ({j.aciertosLista.length})</div>
                                    <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                                        {j.aciertosLista.map((a, k) => (
                                            <span key={k} title={a.categoria} style={{ background:'#eefaf0', borderRadius:6, padding:'2px 7px', fontSize:'0.76rem', color:'#2c3e50' }}>{a.palabra}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// Reto de etiquetas del Visor 3D: localizar piezas sobre un modelo.
const Visor3DCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const modelo = j.modelo || inf.modelo || '';
    const pct = j.porcentaje ?? (j.intentos > 0 ? Math.round((j.aciertos / j.intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:modoSeleccion?'pointer':'default' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>🧊</span>
                <div style={{ flex:1, minWidth:150 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        Visor 3D{modelo && <span style={{ color:'#0d9488', fontWeight:600 }}> · {modelo}</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos??0}/{j.intentos??0}</span>
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const EsculpirCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const objetivo = j.objetivo || inf.objetivo || '';
    const material = j.material || inf.material || '';
    const pct = j.porcentaje ?? 0;
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const t = j.tiempo || 0;

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:modoSeleccion?'pointer':'default' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>🗿</span>
                <div style={{ flex:1, minWidth:150 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        Taller de escultura{objetivo && <span style={{ color:'#b45309', fontWeight:600 }}> · {objetivo}</span>}
                        {material && <span style={{ marginLeft:6, fontWeight:400, color:'#7f8c8d', fontSize:'0.8rem' }}>({material})</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                        {t > 0 && <span style={{ marginLeft:5 }}>· ⏱ {Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</span>}
                    </div>
                </div>
                <span title="Parecido con la forma objetivo" style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                {j.sobranteCm3 != null && <span title="Material que sobra" style={{ padding:'2px 8px', borderRadius:20, background:'#fff7ed', fontWeight:700, fontSize:'0.74rem', color:'#b45309' }}>+{j.sobranteCm3} cm³</span>}
                {j.faltaCm3 != null && <span title="Material quitado de más" style={{ padding:'2px 8px', borderRadius:20, background:'#fdecea', fontWeight:700, fontSize:'0.74rem', color:'#e74c3c' }}>−{j.faltaCm3} cm³</span>}
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const BunkerCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    // Informes antiguos: solo guardaban la puntuación en "aciertos" (sin total de preguntas)
    const esAntiguo = j.total == null && j.puntuacion == null;
    const acertadas = esAntiguo ? null : (j.aciertos ?? 0);
    const total = j.total ?? 0;
    const puntos = esAntiguo ? j.aciertos : j.puntuacion;
    const pct = j.porcentaje ?? (total > 0 ? Math.round(((acertadas || 0) / total) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8', transition:'border 0.1s' }}>
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>🎯</span>
                <div style={{ flex:1, minWidth:100 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        {inf.recursoTitulo || 'Bunker Quiz'}
                        {inf.hoja && <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.8rem' }}>{inf.hoja}</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                    {!esAntiguo && (
                        <>
                            <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }} title="Preguntas acertadas (sin disparar a la respuesta correcta)">
                                ✓ {acertadas}/{total} preguntas
                            </span>
                            {j.fallos > 0 && (
                                <span style={{ padding:'2px 8px', borderRadius:20, background:'#fdecea', fontWeight:700, fontSize:'0.78rem', color:'#e74c3c' }} title="Preguntas en las que disparó a la respuesta correcta">
                                    ✗ {j.fallos}
                                </span>
                            )}
                            <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                        </>
                    )}
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#fff4e0', fontWeight:700, fontSize:'0.78rem', color:'#e67e22' }}>
                        ⭐ {puntos ?? '—'} pts
                    </span>
                    {j.completado != null && (
                        <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontSize:'0.74rem', color:'#7f8c8d' }}>
                            {j.completado ? '🏆 Completado' : '💀 Eliminado'}
                        </span>
                    )}
                </div>
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe">
                        <Trash2 size={13}/>
                    </button>
                )}
            </div>
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const LineaTiempoCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const intentos = j.intentos ?? 0;
    const total = j.total ?? j.aciertos ?? 0;
    // Menos intentos = mejor. Verde si lo clava (1 intento), naranja hasta 3, rojo si más.
    const intColor = intentos <= 1 ? '#27ae60' : intentos <= 3 ? '#e67e22' : '#e74c3c';

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8', transition:'border 0.1s' }}>
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>🕰️</span>
                <div style={{ flex:1, minWidth:100 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        {inf.recursoTitulo || 'Línea del Tiempo'}
                        {inf.hoja && <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.8rem' }}>{inf.hoja}</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                    {total > 0 && (
                        <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f1f8', color:'#1f5f86', fontWeight:700, fontSize:'0.78rem' }}>
                            📅 {total} eventos
                        </span>
                    )}
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color: intColor }}>
                        🎯 {intentos} {intentos === 1 ? 'intento' : 'intentos'}
                    </span>
                </div>
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe">
                        <Trash2 size={13}/>
                    </button>
                )}
            </div>
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// ─── Tarjeta especial para Cálculo Mental ────────────────────────────────────
const CalculoCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const aciertos = j.aciertos ?? 0;
    const fallos   = j.fallos   ?? 0;
    const intentos = j.intentos ?? (aciertos + fallos);
    const puntos   = j.puntos   ?? 0;
    const skips    = j.skips    ?? 0;
    const pct      = j.porcentaje ?? (intentos > 0 ? Math.round((aciertos / intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const cfg      = j.config || {};

    const opsActivas = cfg.operaciones
        ? Object.entries(cfg.operaciones).filter(([,v]) => v).map(([k]) =>
            ({ suma: '➕', resta: '➖', multiplicacion: '✖️', division: '➗', combinadas: '🧮 combinadas', problemas: '📖 problemas', columna: '🧱 en columna' }[k] || k))
        : [];
    const tiposActivos = cfg.tipos
        ? Object.entries(cfg.tipos).filter(([,v]) => v).map(([k]) =>
            ({ positivos: 'Positivos', negativos: 'Negativos', decimales: 'Decimales', fracciones: 'Fracciones', naturales: 'Problemas de naturales', enteros: 'Problemas de enteros' }[k] || k))
        : [];
    const modoTexto = cfg.numEjercicios
        ? `${cfg.numEjercicios} ejercicios`
        : cfg.tiempo
        ? `${cfg.tiempo < 60 ? cfg.tiempo + 's' : cfg.tiempo / 60 + ' min'}`
        : null;

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #fce4ec', transition:'border 0.1s' }}>
            {/* Cabecera */}
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>🧠</span>
                <div style={{ flex:1, minWidth:100 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        Cálculo Mental
                        {j.reto && <span style={{ marginLeft:8, padding:'1px 8px', borderRadius:20, background:'#eef4fb', color:'#1565C0', fontSize:'0.72rem', fontWeight:700 }}>🎯 {j.reto}</span>}
                        {puntos > 0 && <span style={{ marginLeft:8, fontWeight:400, color:'#E91E63', fontSize:'0.8rem' }}>🏆 {puntos} pts</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso  && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', color:'#27ae60', fontWeight:700, fontSize:'0.78rem' }}>✅ {aciertos}</span>
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#fdecea', color:'#e74c3c', fontWeight:700, fontSize:'0.78rem' }}>❌ {fallos}</span>
                    {skips > 0 && <span style={{ padding:'2px 8px', borderRadius:20, background:'#fff8e1', color:'#f39c12', fontWeight:700, fontSize:'0.78rem' }}>⏭ {skips}</span>}
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color: pctColor(pct) }}>{pct}%</span>
                </div>
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe">
                        <Trash2 size={13}/>
                    </button>
                )}
            </div>
            {/* Desglose configuración */}
            {(opsActivas.length > 0 || tiposActivos.length > 0 || modoTexto) && (
                <div style={{ padding:'8px 15px 10px', borderTop:'1px solid #fce4ec', background:'#fff9fb', display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
                    {opsActivas.length > 0 && (
                        <div style={{ display:'flex', gap:4, alignItems:'center' }}>
                            <span style={{ fontSize:'0.7rem', color:'#aaa', fontWeight:600 }}>OPS</span>
                            {opsActivas.map(op => (
                                <span key={op} style={{ padding:'1px 7px', borderRadius:10, background:'#fce4ec', color:'#E91E63', fontWeight:700, fontSize:'0.78rem' }}>{op}</span>
                            ))}
                        </div>
                    )}
                    {tiposActivos.length > 0 && (
                        <div style={{ display:'flex', gap:4, alignItems:'center' }}>
                            <span style={{ fontSize:'0.7rem', color:'#aaa', fontWeight:600 }}>TIPO</span>
                            {tiposActivos.map(t => (
                                <span key={t} style={{ padding:'1px 7px', borderRadius:10, background:'#f3f4f6', color:'#555', fontWeight:600, fontSize:'0.75rem' }}>{t}</span>
                            ))}
                        </div>
                    )}
                    {(cfg.minNum != null || cfg.maxNum != null) && (
                        <span style={{ fontSize:'0.75rem', color:'#7f8c8d' }}>📏 {cfg.minNum}–{cfg.maxNum}</span>
                    )}
                    {modoTexto && (
                        <span style={{ fontSize:'0.75rem', color:'#7f8c8d' }}>⏱ {modoTexto}</span>
                    )}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// ─── Tarjeta especial para Fracciones ────────────────────────────────────────
const TIPOS_FRAC_LABEL = {
    identificar: '👁 Identificar', equivalente: '≡ Equivalentes', simplificar: '✂️ Simplificar',
    suma: '➕ Suma', resta: '➖ Resta', mult: '✖️ Multiplicar', div: '➗ Dividir',
    pot: 'xⁿ Potencia', raiz: '√ Raíz', combinadas: '🧮 Combinadas', problemas: '📖 Problemas', columna: '🧱 En columna',
};
const NIVEL_FRAC_LABEL = { 1: '👶 Fácil', 2: '🤓 Medio', 3: '🔥 Difícil' };

// Chip de "reto por enlace" (jugadores[0].reto = título del reto)
const ChipReto = ({ reto }) => reto ? <span style={{ marginLeft:8, padding:'1px 8px', borderRadius:20, background:'#eef4fb', color:'#1565C0', fontSize:'0.72rem', fontWeight:700 }}>🎯 {reto}</span> : null;

const FraccionesCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador, titulo = 'Fracciones', emoji = '🍰' }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [expandido, setExpandido] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const aciertos = j.aciertos ?? 0;
    const fallos   = j.fallos   ?? 0;
    const intentos = j.intentos ?? (aciertos + fallos);
    const puntos   = j.puntos   ?? 0;
    const skips    = j.skips    ?? 0;
    const pct      = j.porcentaje ?? (intentos > 0 ? Math.round((aciertos / intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const cfg      = j.config || {};
    const detalle  = j.detalle || [];
    const modoTexto = cfg.numEjercicios
        ? `${cfg.numEjercicios} ejercicios`
        : cfg.tiempo ? `${cfg.tiempo < 60 ? cfg.tiempo + 's' : cfg.tiempo / 60 + ' min'}` : null;

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #f3e5f5' }}>
            <div onClick={modoSeleccion ? onSeleccionar : () => detalle.length && setExpandido(p => !p)}
                style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: (modoSeleccion || detalle.length) ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>{emoji}</span>
                <div style={{ flex:1, minWidth:100 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        {titulo}
                        {puntos > 0 && <span style={{ marginLeft:8, fontWeight:400, color:'#7b1fa2', fontSize:'0.8rem' }}>🏆 {puntos} pts</span>}
                        <ChipReto reto={j.reto} />
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1 }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', color:'#27ae60', fontWeight:700, fontSize:'0.78rem' }}>✅ {aciertos}</span>
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#fdecea', color:'#e74c3c', fontWeight:700, fontSize:'0.78rem' }}>❌ {fallos}</span>
                    {skips > 0 && <span style={{ padding:'2px 8px', borderRadius:20, background:'#fff8e1', color:'#f39c12', fontWeight:700, fontSize:'0.78rem' }}>⏭ {skips}</span>}
                    <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color: pctColor(pct) }}>{pct}%</span>
                </div>
                {!modoSeleccion && (
                    <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }} title="Eliminar informe">
                        <Trash2 size={13}/>
                    </button>
                )}
            </div>

            {(cfg.tipos?.length > 0 || modoTexto || cfg.nivel) && (
                <div style={{ padding:'8px 15px 10px', borderTop:'1px solid #f3e5f5', background:'#faf5fc', display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
                    {cfg.tipos?.length > 0 && (
                        <div style={{ display:'flex', gap:4, alignItems:'center', flexWrap:'wrap' }}>
                            <span style={{ fontSize:'0.7rem', color:'#aaa', fontWeight:600 }}>TIPOS</span>
                            {cfg.tipos.map(t => (
                                <span key={t} style={{ padding:'1px 7px', borderRadius:10, background:'#f3e5f5', color:'#7b1fa2', fontWeight:700, fontSize:'0.75rem' }}>{TIPOS_FRAC_LABEL[t] || t}</span>
                            ))}
                        </div>
                    )}
                    {cfg.nivel && <span style={{ fontSize:'0.75rem', color:'#7f8c8d' }}>{NIVEL_FRAC_LABEL[cfg.nivel] || cfg.nivel}</span>}
                    {modoTexto && <span style={{ fontSize:'0.75rem', color:'#7f8c8d' }}>⏱ {modoTexto}</span>}
                    {detalle.length > 0 && (
                        <button onClick={()=>setExpandido(p=>!p)} style={{ marginLeft:'auto', padding:'3px 10px', borderRadius:20, border:'1px solid #e1bee7', background:'white', color:'#7b1fa2', fontWeight:700, fontSize:'0.72rem', cursor:'pointer' }}>
                            {expandido ? 'Ocultar ejercicios' : `Ver ${detalle.length} ejercicios`}
                        </button>
                    )}
                </div>
            )}

            {expandido && detalle.length > 0 && (
                <div style={{ borderTop:'1px solid #f3e5f5', padding:'8px 15px 12px', display:'flex', flexDirection:'column', gap:5 }}>
                    {detalle.map((d, i) => (
                        <div key={i} style={{ display:'flex', gap:8, alignItems:'center', fontSize:'0.78rem', padding:'4px 8px', borderRadius:8, background: d.ok ? '#f1fbf3' : d.saltado ? '#fffbf0' : '#fdf2f2' }}>
                            <span>{d.ok ? '✅' : d.saltado ? '⏭' : '❌'}</span>
                            <span style={{ flex:1, color:'#2c3e50' }}>{d.enunciado}</span>
                            {!d.ok && !d.saltado && <span style={{ color:'#e74c3c' }}>puso {d.respuesta}</span>}
                            <span style={{ color:'#7f8c8d', fontWeight:700 }}>= {d.solucion}</span>
                        </div>
                    ))}
                </div>
            )}

            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// ─── Tarjeta especial para Sistemas de Ecuaciones ────────────────────────────
const EcuacionSistemasCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [expandido, setExpandido] = useState(false);
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const pct = j.porcentaje ?? (j.intentos > 0 ? Math.round((j.aciertos / j.intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const porTipo = j.porTipo || [];
    const porDificultad = j.porDificultad || [];
    const problemas = j.problemasResueltos || [];

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            {/* Cabecera */}
            <div onClick={modoSeleccion ? onSeleccionar : () => setExpandido(p => !p)}
                style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:'pointer' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>🧮</span>
                <div style={{ flex:1, minWidth:120 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>Sistemas de Ecuaciones</div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', display:'flex', alignItems:'center', gap:4, flexWrap:'wrap' }}>
                        <Clock size={10}/>{fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos??0}/{j.intentos??0}</span>
                {expandido ? <ChevronUp size={16} color="#95a5a6"/> : <ChevronDown size={16} color="#95a5a6"/>}
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>

            {/* Detalle */}
            {expandido && (
                <div style={{ padding:'6px 15px 14px', borderTop:'1px solid #f0f0f0', fontSize:'0.82rem', color:'#34495e' }}>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap', margin:'8px 0' }}>
                        <span style={{ padding:'3px 10px', borderRadius:20, background:'#e8f5e9', color:'#27ae60', fontWeight:700 }}>✓ {j.aciertos??0} correctos</span>
                        <span style={{ padding:'3px 10px', borderRadius:20, background:'#fff4e6', color:'#e67e22', fontWeight:700 }}>👁 {j.revelados??0} vistos sin resolver</span>
                        <span style={{ padding:'3px 10px', borderRadius:20, background:'#eef2ff', color:'#4b3db3', fontWeight:700 }}>Σ {j.intentos??0} ejercicios</span>
                    </div>

                    {porTipo.length > 0 && (
                        <div style={{ marginTop:8 }}>
                            <div style={{ fontWeight:700, color:'#7f8c8d', fontSize:'0.76rem', textTransform:'uppercase', marginBottom:4 }}>Por tipo</div>
                            {porTipo.map((t, i) => (
                                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'2px 0', borderBottom:'1px dashed #eee' }}>
                                    <span>{t.label}</span><span style={{ fontWeight:700 }}>{t.aciertos}/{t.total} ✓</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {porDificultad.length > 0 && (
                        <div style={{ marginTop:10 }}>
                            <div style={{ fontWeight:700, color:'#7f8c8d', fontSize:'0.76rem', textTransform:'uppercase', marginBottom:4 }}>Dificultad</div>
                            {porDificultad.map((d, i) => (
                                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'2px 0', borderBottom:'1px dashed #eee' }}>
                                    <span>{d.label}</span><span style={{ fontWeight:700 }}>{d.aciertos}/{d.total} ✓</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {problemas.length > 0 && (
                        <div style={{ marginTop:10 }}>
                            <div style={{ fontWeight:700, color:'#7f8c8d', fontSize:'0.76rem', textTransform:'uppercase', marginBottom:4 }}>Problemas resueltos ({problemas.length})</div>
                            <div style={{ color:'#57606f', fontSize:'0.78rem' }}>{problemas.join(', ')}</div>
                        </div>
                    )}
                </div>
            )}

            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// ─── Tarjeta especial para Potencias y Raíces ────────────────────────────────
const PotenciasRaicesCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [expandido, setExpandido] = useState(false);
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const pct = j.porcentaje ?? (j.intentos > 0 ? Math.round((j.aciertos / j.intentos) * 100) : 0);
    const pctColor = p => p >= 75 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const porTipo = j.porTipo || [];

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion ? onSeleccionar : () => setExpandido(p => !p)}
                style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:'pointer' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>⚡</span>
                <div style={{ flex:1, minWidth:120 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>Potencias y Raíces</div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', display:'flex', alignItems:'center', gap:4, flexWrap:'wrap' }}>
                        <Clock size={10}/>{fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos??0}/{j.intentos??0}</span>
                {expandido ? <ChevronUp size={16} color="#95a5a6"/> : <ChevronDown size={16} color="#95a5a6"/>}
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>

            {expandido && porTipo.length > 0 && (
                <div style={{ padding:'6px 15px 14px', borderTop:'1px solid #f0f0f0', fontSize:'0.82rem', color:'#34495e' }}>
                    <div style={{ fontWeight:700, color:'#7f8c8d', fontSize:'0.76rem', textTransform:'uppercase', margin:'8px 0 4px' }}>Por tipo de ejercicio</div>
                    {porTipo.map((t, i) => (
                        <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'3px 0', borderBottom:'1px dashed #eee' }}>
                            <span>{t.label}</span>
                            <span style={{ fontWeight:700, color:pctColor(t.porcentaje) }}>{t.porcentaje}% <span style={{ color:'#95a5a6', fontWeight:500 }}>({t.aciertos}/{t.intentos})</span></span>
                        </div>
                    ))}
                </div>
            )}

            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// ─── Tarjeta especial para Entrenamiento Auditivo (MusicCompass) ─────────────
// Trabajo de escritura (Control de Aula · EditorEscritura.jsx): texto entregado + preguntas del profesor sobre él.
const EscrituraCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const palabras = inf.palabras ?? j.palabras ?? 0;
    const colorPal = (inf.maxPalabras > 0 && palabras > inf.maxPalabras) ? '#dc2626'
        : (inf.minPalabras > 0 && palabras < inf.minPalabras) ? '#d97706' : '#16a34a';
    const numPreguntas = (inf.preguntas || []).length;
    const claves = inf.palabrasClave || [];
    const faltanClave = inf.palabrasClaveFaltan || [];

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:()=>setAbierto(a=>!a)} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:'pointer' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>✍️</span>
                <div style={{ flex:1, minWidth:150 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>Escritura · {inf.titulo || 'sin título'}</div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {inf.sala && <span style={{ marginLeft:5, color:'#aaa' }}>(sala {inf.sala})</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:colorPal }}>{palabras} palabras</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#ecfeff', fontWeight:700, fontSize:'0.78rem', color:'#0e7490' }}>❓ {numPreguntas}</span>
                {claves.length > 0 && <span title={faltanClave.length ? `Faltan: ${faltanClave.join(', ')}` : 'Contiene todas las palabras clave'} style={{ padding:'2px 8px', borderRadius:20, background: faltanClave.length ? '#fef3c7' : '#dcfce7', fontWeight:700, fontSize:'0.78rem', color: faltanClave.length ? '#b45309' : '#166534' }}>🔑 {claves.length - faltanClave.length}/{claves.length}</span>}
                {inf.pegadosBloqueados > 0 && <span title="Intentos de pegar bloqueados" style={{ padding:'2px 8px', borderRadius:20, background:'#fee2e2', fontWeight:700, fontSize:'0.78rem', color:'#b91c1c' }}>🚫 {inf.pegadosBloqueados}</span>}
                {inf.salidasPestana > 0 && <span title="Salidas de la pestaña" style={{ padding:'2px 8px', borderRadius:20, background:'#fef3c7', fontWeight:700, fontSize:'0.78rem', color:'#b45309' }}>👀 {inf.salidasPestana}</span>}
                {!modoSeleccion && (abierto ? <ChevronUp size={16} color="#95a5a6"/> : <ChevronDown size={16} color="#95a5a6"/>)}
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            {abierto && !modoSeleccion && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'12px 15px', display:'flex', flexDirection:'column', gap:12 }}>
                    {inf.consigna && <div style={{ fontSize:'0.82rem', color:'#475569', background:'#f0fdfa', borderLeft:'4px solid #14b8a6', borderRadius:8, padding:'7px 10px', whiteSpace:'pre-wrap' }}>{inf.consigna}</div>}
                    {claves.length > 0 && <ChipsClave claves={claves} faltan={faltanClave} />}
                    <div style={{ whiteSpace:'pre-wrap', fontFamily:"Georgia, 'Times New Roman', serif", fontSize:'1rem', lineHeight:1.7, color:'#1e293b', maxHeight:420, overflowY:'auto' }}>
                        {inf.texto || <span style={{ color:'#94a3b8' }}>(vacío)</span>}
                    </div>
                    <PreguntasTexto key={inf.id} informeId={inf.id} preguntasIniciales={inf.preguntas || []} />
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este texto y sus preguntas?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const MiniAppCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const pct = j.porcentaje;
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:modoSeleccion?'pointer':'default' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>⚡</span>
                <div style={{ flex:1, minWidth:150 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>Mini-app · {inf.recursoTitulo || 'sin título'}</div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                {j.resumen && <span style={{ padding:'2px 8px', borderRadius:20, background:'#fef3c7', fontWeight:700, fontSize:'0.78rem', color:'#b45309' }}>📤 {j.resumen}</span>}
                {pct != null && <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>}
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const EnigmicCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const pct = j.porcentaje ?? (j.intentos > 0 ? Math.round((j.aciertos / j.intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const mmss = s => s == null ? null : `${Math.floor(s/60)}m ${String(s%60).padStart(2,'0')}s`;

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:modoSeleccion?'pointer':'default' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>🕵️‍♂️</span>
                <div style={{ flex:1, minWidth:150 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>Enigmic · acertijos de lógica</div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos??0}/{j.intentos??0}</span>
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            <div style={{ padding:'0 15px 11px', display:'flex', gap:6, flexWrap:'wrap' }}>
                {j.idioma && <span style={{ fontSize:'0.72rem', background:'#ede9fe', color:'#6d28d9', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>{j.idioma}</span>}
                {j.nivel && <span style={{ fontSize:'0.72rem', background:'#fef3c7', color:'#b45309', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>Nivel {j.nivel}</span>}
                {j.tablero && <span style={{ fontSize:'0.72rem', background:'#e0f2fe', color:'#0369a1', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>Tablero {j.tablero}</span>}
                {j.modo && <span style={{ fontSize:'0.72rem', background:'#ecfeff', color:'#0e7490', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>{j.modo === 'Solo escucha' ? '🎧' : '📖'} {j.modo}</span>}
                {j.tiempoTotal ? <span style={{ fontSize:'0.72rem', background:'#f3f4f6', color:'#475569', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>⏱️ {mmss(j.tiempoTotal)}</span> : null}
                {j.ayudas ? <span style={{ fontSize:'0.72rem', background:'#fee2e2', color:'#b91c1c', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>💡 {j.ayudas} ayudas</span> : null}
                {j.pistasCasilla ? <span style={{ fontSize:'0.72rem', background:'#fff7ed', color:'#c2410c', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>🔍 {j.pistasCasilla} pistas de casilla</span> : null}
                {j.puntos != null ? <span style={{ fontSize:'0.72rem', background:'#fef9c3', color:'#a16207', borderRadius:20, padding:'2px 9px', fontWeight:700 }}>⭐ {j.puntos} puntos</span> : null}
                {Array.isArray(j.categorias) && j.categorias.map(c => (
                    <span key={c} style={{ fontSize:'0.72rem', background:'#f1f5f9', color:'#475569', borderRadius:20, padding:'2px 9px' }}>{c}</span>
                ))}
            </div>
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const VaniLaCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const pct = j.porcentaje ?? (j.intentos > 0 ? Math.round((j.aciertos / j.intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const palabras = Array.isArray(j.palabras) ? j.palabras : [];
    const fallos = Array.isArray(j.fallosTilde) ? j.fallosTilde : [];

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:()=>setAbierto(a=>!a)} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:'pointer' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>🔤</span>
                <div style={{ flex:1, minWidth:150 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>VaniLa{j.modo ? ` · ${j.modo}` : ''}{j.idioma ? ` · ${String(j.idioma).toUpperCase()}` : ''}</div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#fef9c3', fontWeight:700, fontSize:'0.78rem', color:'#a16207' }}>⭐ {j.puntos ?? 0}</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos??0}/{j.intentos??0}</span>
                {abierto ? <ChevronUp size={15} color="#95a5a6"/> : <ChevronDown size={15} color="#95a5a6"/>}
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            <div style={{ padding:'0 15px 11px', display:'flex', gap:6, flexWrap:'wrap' }}>
                {j.rondas ? <span style={{ fontSize:'0.72rem', background:'#ede9fe', color:'#6d28d9', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>{j.rondas} ronda{j.rondas > 1 ? 's' : ''}{j.duracion ? ` · ${j.duracion} s` : ''}</span> : null}
                {j.masLarga ? <span style={{ fontSize:'0.72rem', background:'#e0f2fe', color:'#0369a1', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>🏔️ Más larga: {String(j.masLarga).toUpperCase()}</span> : null}
                <span style={{ fontSize:'0.72rem', background: fallos.length ? '#fee2e2' : '#f1f5f9', color: fallos.length ? '#b91c1c' : '#475569', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>✍️ {fallos.length} fallo{fallos.length === 1 ? '' : 's'} de tilde</span>
                {j.noExisten ? <span style={{ fontSize:'0.72rem', background:'#f1f5f9', color:'#475569', borderRadius:20, padding:'2px 9px', fontWeight:600 }}>❓ {j.noExisten} inexistentes</span> : null}
            </div>
            {abierto && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'10px 15px', fontSize:'0.82rem' }}>
                    {fallos.length > 0 && (
                        <div style={{ marginBottom:10 }}>
                            <div style={{ fontWeight:700, color:'#b91c1c', marginBottom:4 }}>Tildes a repasar</div>
                            {fallos.map((f, k) => <div key={k}><s style={{ color:'#95a5a6' }}>{f.escrita}</s> → <b style={{ color:'#27ae60' }}>{f.correcta}</b></div>)}
                        </div>
                    )}
                    <div style={{ fontWeight:700, color:'#2c3e50', marginBottom:4 }}>Palabras ({palabras.length})</div>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                        {palabras.map((p, k) => <span key={k} style={{ padding:'2px 8px', borderRadius:12, background:'#f5f3ff', color:'#5b21b6', fontWeight:600 }}>{p}</span>)}
                        {!palabras.length && <span style={{ color:'#aaa' }}>Sin palabras</span>}
                    </div>
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// ─── Contabilidad del supermercado (situación de aprendizaje) ──────────────────
const ContabilidadSuperCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const pct = j.porcentaje ?? (j.intentos > 0 ? Math.round((j.aciertos/j.intentos)*100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const icono = e => e === 'ok' ? '✅' : e === 'revelado' ? '👁️' : '⏳';
    const fmtE = v => (v ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:()=>setAbierto(a=>!a)} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:'pointer' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>🏪</span>
                <div style={{ flex:1, minWidth:160 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>Contabilidad del supermercado{j.empresa ? ` · ${j.empresa}` : ' · Primeros pasos'}</div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                        {j.modo && <span style={{ marginLeft:5 }}>· {j.modo === 'reto' ? '🎯 Reto' : '🧭 Con ayuda'}</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                <span title="Asientos correctos sin ver la solución" style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos??0}/{j.intentos??0}</span>
                {j.completado && <span style={{ padding:'2px 8px', borderRadius:20, background:j.resultado>=0?'#e8f5e9':'#fdecea', fontWeight:700, fontSize:'0.78rem', color:j.resultado>=0?'#27ae60':'#e74c3c' }}>{j.resultado>=0?'Beneficio':'Pérdida'} {fmtE(Math.abs(j.resultado))}</span>}
                {abierto ? <ChevronUp size={16} color="#95a5a6"/> : <ChevronDown size={16} color="#95a5a6"/>}
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            {abierto && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'10px 15px', fontSize:'0.82rem', color:'#2c3e50' }}>
                    <div style={{ display:'flex', gap:14, flexWrap:'wrap', marginBottom:8, color:'#7f8c8d' }}>
                        <span>Mes: <b>{j.mes || '—'}</b></span>
                        <span>Comprobaciones: <b>{j.comprobaciones ?? 0}</b></span>
                        <span>Pistas: <b>{j.pistas ?? 0}</b></span>
                        <span>Soluciones vistas: <b>{j.revelados ?? 0}</b></span>
                        {j.quiz != null && <span>¿Debe o Haber?: <b>{j.quiz}/10</b></span>}
                    </div>
                    {(j.pasos || []).length > 0 && (
                        <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
                            <b style={{ color:'#7f8c8d' }}>🐣 Primeros pasos:</b>
                            {j.pasos.map(p => <span key={p.n} title={p.titulo} style={{ padding:'1px 8px', borderRadius:20, background:p.superado?'#e8f5e9':p.mejor!=null?'#fff4e5':'#f3f4f6', color:p.superado?'#27ae60':p.mejor!=null?'#e67e22':'#aaa', fontWeight:700 }}>{p.n}. {p.superado?'✅':''} {p.mejor!=null?`${p.mejor}/${p.total}`:'—'}</span>)}
                        </div>
                    )}
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(230px, 1fr))', gap:4 }}>
                        {(j.asientos || []).map((a, i) => (
                            <div key={i}>{icono(a.estado)} <b>{i+1}.</b> {a.titulo} <span style={{ color:'#aaa' }}>({a.intentos} int.{a.pistas ? `, ${a.pistas} pista${a.pistas>1?'s':''}` : ''})</span></div>
                        ))}
                    </div>
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// Situación de aprendizaje «Mi empresa de placas solares» (situaciones/empresaSolar): logo, fases y resumen de la propuesta
const EmpresaSolarCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const r = j.resumen || {};
    const pct = j.porcentaje ?? (j.intentos > 0 ? Math.round((j.aciertos/j.intentos)*100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const fmtN = (v, d = 0) => (v ?? 0).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:()=>setAbierto(a=>!a)} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:'pointer' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                {j.logo ? <img src={j.logo} alt="" style={{ width:38, height:38, objectFit:'contain', borderRadius:8, border:`2px solid ${j.color || '#d97706'}`, background:'white' }}/> : <span style={{ fontSize:'1.4rem' }}>☀️</span>}
                <div style={{ flex:1, minWidth:160 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>Empresa solar{j.empresa ? ` · ${j.empresa}` : ''}</div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                        {j.pedido && <span style={{ marginLeft:5 }}>· pedido {j.pedido}</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:700, fontSize:'0.78rem', color:pctColor(pct) }}>{pct}%</span>
                <span title="Cálculos correctos sin ver la solución" style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos??0}/{j.intentos??0}</span>
                {r.total != null && <span title="Precio final de la propuesta" style={{ padding:'2px 8px', borderRadius:20, background: r.total <= (r.presupuestoMax ?? Infinity) ? '#fff7ed' : '#fdecea', fontWeight:700, fontSize:'0.78rem', color: r.total <= (r.presupuestoMax ?? Infinity) ? '#b45309' : '#e74c3c' }}>{fmtN(r.total, 0)} €</span>}
                {abierto ? <ChevronUp size={16} color="#95a5a6"/> : <ChevronDown size={16} color="#95a5a6"/>}
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            {abierto && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'10px 15px', fontSize:'0.82rem', color:'#2c3e50' }}>
                    <div style={{ display:'flex', gap:14, flexWrap:'wrap', alignItems:'flex-start' }}>
                        {j.logo && <img src={j.logo} alt="Logo" style={{ width:110, height:110, objectFit:'contain', borderRadius:10, border:`2px solid ${j.color || '#d97706'}`, background:'white' }}/>}
                        <div style={{ flex:1, minWidth:220 }}>
                            {j.eslogan && <div style={{ fontStyle:'italic', marginBottom:4 }}>«{j.eslogan}»</div>}
                            {j.idea && <div style={{ color:'#7f8c8d', marginBottom:6 }}>💭 {j.idea}</div>}
                            <div style={{ color:'#7f8c8d' }}>Cliente: <b>{j.cliente || '—'}</b> ({j.ciudad || '—'})</div>
                            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:6, color:'#7f8c8d' }}>
                                <span>Paneles: <b>{r.paneles ?? '—'}</b> × {r.panel || '—'}</span>
                                <span>Potencia: <b>{fmtN(r.kWp, 2)} kWp</b></span>
                                <span>Inversor: <b>{r.inversorKw != null ? `${fmtN(r.inversorKw, 1)} kW` : '—'}</b>{r.inversorKw != null && (r.inversorOk ? ' ✅' : ' ❌')}</span>
                                <span>Batería: <b>{r.bateria ? `${r.bateria} kWh` : 'No'}</b></span>
                                <span>Producción: <b>{fmtN(r.produccion)} kWh</b> / consumo {fmtN(r.consumo)} kWh</span>
                                <span>Beneficio: <b>{r.margen ?? '—'} %</b></span>
                                <span>Precio: <b>{r.total != null ? `${fmtN(r.total, 2)} €` : 'sin calcular'}</b> (máx. {fmtN(r.presupuestoMax)} €)</span>
                                <span>Ahorro/año: <b>{fmtN(r.ahorro, 2)} €</b></span>
                                <span>Amortización: <b>{r.amortizacion != null ? `${fmtN(r.amortizacion, 1)} años` : '—'}</b></span>
                                {r.kwhAhorrados > 0 && <span>Eficiencia: <b>−{fmtN(r.kwhAhorrados)} kWh</b></span>}
                            </div>
                        </div>
                    </div>
                    {(j.fases || []).length > 0 && (
                        <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginTop:10 }}>
                            {j.fases.map(f => {
                                const completa = f.total > 0 && f.hechas === f.total;
                                return <span key={f.n} title={f.titulo} style={{ padding:'1px 8px', borderRadius:20, background: completa ? '#e8f5e9' : f.hechas > 0 ? '#fff4e5' : '#f3f4f6', color: completa ? '#27ae60' : f.hechas > 0 ? '#e67e22' : '#aaa', fontWeight:700 }}>{f.n}. {f.titulo}: {f.ok}/{f.total}</span>;
                            })}
                        </div>
                    )}
                    {j.revelados > 0 && <div style={{ color:'#95a5a6', marginTop:6 }}>Soluciones vistas: {j.revelados}</div>}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// Hoja interactiva de Física y Química (/?hojafq=ID): resultado con el detalle de cada pregunta
const HojaFQCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const pct = j.porcentaje ?? (j.intentos > 0 ? Math.round((j.aciertos / j.intentos) * 100) : 0);
    const pctColor = p => p >= 80 ? '#27ae60' : p >= 50 ? '#e67e22' : '#e74c3c';
    const detalle = Array.isArray(j.detalle) ? j.detalle : [];
    return (
        <div style={{ background: 'white', borderRadius: 13, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion ? onSeleccionar : () => setAbierto(a => !a)} style={{ padding: '11px 15px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', cursor: 'pointer' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e => { e.stopPropagation(); onSeleccionar(); }} onClick={e => e.stopPropagation()} style={{ width: 17, height: 17, cursor: 'pointer', accentColor: '#1565C0' }} />}
                <span style={{ fontSize: '1.4rem' }}>{inf.area === 'Química' ? '🧪' : '⚛️'}</span>
                <div style={{ flex: 1, minWidth: 160 }}>
                    <div style={{ fontWeight: 700, color: '#2c3e50', fontSize: '0.92rem' }}>{inf.titulo || 'Hoja de Física y Química'}</div>
                    <div style={{ fontSize: '0.74rem', color: '#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e => { e.stopPropagation(); onBuscarJugador?.(j.nombre); }} style={{ cursor: 'pointer', borderBottom: '1px dotted #aaa', fontWeight: 600, color: '#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft: 5, color: '#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <span style={{ padding: '2px 8px', borderRadius: 20, background: '#f3f4f6', fontWeight: 700, fontSize: '0.78rem', color: pctColor(pct) }}>{pct}%</span>
                <span style={{ padding: '2px 8px', borderRadius: 20, background: '#e8f5e9', fontWeight: 700, fontSize: '0.78rem', color: '#27ae60' }}>✓ {j.aciertos ?? 0}/{j.intentos ?? 0}</span>
                {j.sinMarcar > 0 && <span title="Respuestas abiertas que el alumno no autoevaluó" style={{ padding: '2px 8px', borderRadius: 20, background: '#fef3c7', fontWeight: 700, fontSize: '0.74rem', color: '#92400e' }}>❓ {j.sinMarcar}</span>}
                {detalle.length > 0 && <span style={{ color: '#95a5a6', fontSize: '0.8rem' }}>{abierto ? '▾' : '▸'} detalle</span>}
                {!modoSeleccion && <button onClick={e => { e.stopPropagation(); setConfirmar(true); }} style={{ padding: '4px 7px', borderRadius: 7, border: '1px solid #fdd', background: '#fdecea', color: '#e74c3c', cursor: 'pointer' }}><Trash2 size={13} /></button>}
            </div>
            {abierto && detalle.length > 0 && (
                <div style={{ borderTop: '1px solid #f0f0f0', padding: '8px 15px 12px', display: 'grid', gap: 6 }}>
                    {detalle.map((d, i) => (
                        <div key={i} style={{ fontSize: '0.8rem', padding: '6px 9px', borderRadius: 8, background: d.ok === true ? '#f0fdf4' : d.ok === false ? '#fef2f2' : '#fffbeb' }}>
                            <div style={{ color: '#2c3e50' }}><b>{d.n}.</b> {d.enunciado}</div>
                            <div style={{ color: '#555', marginTop: 2 }}>
                                {d.ok === true ? '✅' : d.ok === false ? '❌' : '❓'} Respuesta: <b>{d.respuesta || '(en blanco)'}</b>
                                {d.ok !== true && d.correcta && <span style={{ color: '#27ae60' }}> · Correcta: {d.correcta}</span>}
                                {d.autoevaluada && <span style={{ color: '#95a5a6' }}> · autoevaluada</span>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {confirmar && (
                <div style={{ background: '#fdecea', borderTop: '1px solid #fdd', padding: '10px 15px', display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c" />
                    <span style={{ flex: 1, color: '#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={() => { setConfirmar(false); onBorrar(); }} disabled={borrando} style={{ padding: '4px 12px', borderRadius: 7, border: 'none', background: '#e74c3c', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem' }}>{borrando ? 'Borrando…' : 'Eliminar'}</button>
                    <button onClick={() => setConfirmar(false)} style={{ padding: '4px 10px', borderRadius: 7, border: '1px solid #ddd', background: 'white', cursor: 'pointer', fontSize: '0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background: '#e8f5e9', padding: '8px 15px', fontSize: '0.8rem', color: '#27ae60', display: 'flex', alignItems: 'center', gap: 6 }}><CheckCircle size={13} />Eliminado</div>}
        </div>
    );
};

// ─── Canguro Matemático (prueba completa o mini prueba por enlace /canguro) ───
const CanguroCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const nota = Number(j.nota) || 0;
    const colorNota = nota >= 7 ? '#27ae60' : nota >= 5 ? '#e67e22' : '#e74c3c';
    const colPts = { 3: '#16a34a', 4: '#ea580c', 5: '#dc2626' };
    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:()=>setAbierto(v=>!v)} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:'pointer' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>🦘</span>
                <div style={{ flex:1, minWidth:160 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        Canguro 2026 · {j.nivel || ''} {j.modo === 'mini' ? '· Mini prueba' : '· Prueba completa'}
                        {j.reto && j.reto !== 'Reto' && <span style={{ color:'#b91c1c' }}> · {j.reto}</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#fef2f2', fontWeight:800, fontSize:'0.8rem', color:'#b91c1c' }}>{j.puntos ?? 0}/{j.puntosMax ?? '?'} pts</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:800, fontSize:'0.8rem', color:colorNota }}>Nota {String(nota).replace('.', ',')}</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos ?? 0} · ✗ {j.fallos ?? 0} · ⬜ {j.blanco ?? 0}</span>
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            {abierto && Array.isArray(j.respuestas) && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'10px 15px', display:'flex', gap:5, flexWrap:'wrap' }}>
                    {j.respuestas.map(r => (
                        <span key={r.n} title={`Pregunta ${r.n} · ${r.puntos} puntos`} style={{
                            minWidth:44, textAlign:'center', padding:'3px 6px', borderRadius:8, fontSize:'0.76rem', fontWeight:700,
                            border:`1.5px solid ${colPts[r.puntos] || '#ccc'}`,
                            background: !r.r ? '#f3f4f6' : r.ok ? '#dcfce7' : '#fee2e2', color:'#2c3e50',
                        }}>{r.n}: {r.r || '—'} {!r.r ? '' : r.ok ? '✓' : '✗'}</span>
                    ))}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

// ─── Prueba de diagnóstico (una parte completa por enlace /diagnostico) ───
const DiagnosticoCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const [abierto, setAbierto] = useState(false);
    const j = (inf.jugadores || [])[0] || {};
    const nota = Number(j.nota) || 0;
    const colorNota = nota >= 7 ? '#27ae60' : nota >= 5 ? '#e67e22' : '#e74c3c';
    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border: seleccionado?'2px solid #1565C0':'1.5px solid #e8e8e8' }}>
            <div onClick={modoSeleccion?onSeleccionar:()=>setAbierto(v=>!v)} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:'pointer' }}>
                {modoSeleccion && <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}} onClick={e=>e.stopPropagation()} style={{ width:17,height:17,cursor:'pointer',accentColor:'#1565C0' }}/>}
                <span style={{ fontSize:'1.4rem' }}>📋</span>
                <div style={{ flex:1, minWidth:160 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        Diagnóstico {j.prueba || ''} · {j.parte || ''}{j.modo === 'practica' ? ' · Práctica' : ''}
                        {j.reto && j.reto !== 'Reto' && <span style={{ color:'#0f766e' }}> · {j.reto}</span>}
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6' }}>
                        {fmtFecha(inf.fecha)}
                        {j.nombre && <> · <span onClick={e=>{e.stopPropagation();onBuscarJugador?.(j.nombre);}} style={{ cursor:'pointer', borderBottom:'1px dotted #aaa', fontWeight:600, color:'#2c3e50' }}>{j.nombre}</span></>}
                        {j.curso && <span style={{ marginLeft:5, color:'#aaa' }}>({j.curso})</span>}
                    </div>
                </div>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f0fdfa', fontWeight:800, fontSize:'0.8rem', color:'#0f766e' }}>{j.aciertos ?? 0}/{j.intentos ?? '?'}</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#f3f4f6', fontWeight:800, fontSize:'0.8rem', color:colorNota }}>Nota {String(nota).replace('.', ',')}</span>
                <span style={{ padding:'2px 8px', borderRadius:20, background:'#e8f5e9', fontWeight:700, fontSize:'0.78rem', color:'#27ae60' }}>✓ {j.aciertos ?? 0} · ✗ {j.fallos ?? 0} · ⬜ {j.blanco ?? 0}</span>
                {!modoSeleccion && <button onClick={e=>{e.stopPropagation();setConfirmar(true);}} style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}><Trash2 size={13}/></button>}
            </div>
            {abierto && Array.isArray(j.respuestas) && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'10px 15px', display:'flex', gap:5, flexWrap:'wrap' }}>
                    {j.respuestas.map(r => (
                        <span key={r.n} title={r.codigo || ''} style={{
                            minWidth:40, textAlign:'center', padding:'3px 6px', borderRadius:8, fontSize:'0.76rem', fontWeight:700, border:'1.5px solid #cbd5e1',
                            background: r.blanco ? '#f3f4f6' : r.ok ? '#dcfce7' : '#fee2e2', color:'#2c3e50',
                        }}>{r.n}: {r.blanco ? '—' : r.ok ? '✓' : '✗'}</span>
                    ))}
                </div>
            )}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe?</span>
                    <button onClick={()=>{setConfirmar(false);onBorrar();}} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>{borrando?'Borrando…':'Eliminar'}</button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}
        </div>
    );
};

const MusicCompassCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [expandido,  setExpandido]  = useState(false);
    const [confirmar,  setConfirmar]  = useState(false);
    const [borrando2,  setBorrando2]  = useState(false);

    const jugadores = inf.jugadores || [];

    const puntoColor = (pts, sinPuntos) => {
        if (sinPuntos) return '#94a3b8';
        if (pts >= 8)  return '#22c55e';
        if (pts >= 4)  return '#f59e0b';
        return '#ef4444';
    };
    const puntoBg = (pts, sinPuntos) => {
        if (sinPuntos) return '#f1f5f9';
        if (pts >= 8)  return '#f0fdf4';
        if (pts >= 4)  return '#fffbeb';
        return '#fef2f2';
    };

    const handleBorrar = async () => {
        setBorrando2(true);
        await onBorrar();
        setBorrando2(false);
    };

    return (
        <div style={{ background: 'white', borderRadius: 13, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #dbeafe', transition: 'border 0.1s' }}>

            {/* Cabecera */}
            <div
                onClick={modoSeleccion ? onSeleccionar : () => setExpandido(p => !p)}
                style={{ padding: '11px 15px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', cursor: 'pointer', background: seleccionado ? '#f0f4ff' : 'white' }}
            >
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e => { e.stopPropagation(); onSeleccionar(); }}
                        onClick={e => e.stopPropagation()} style={{ width: 17, height: 17, cursor: 'pointer', accentColor: '#1565C0', flexShrink: 0 }} />
                )}
                <span style={{ fontSize: '1.4rem' }}>🎵</span>
                <div style={{ flex: 1, minWidth: 120 }}>
                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.92rem' }}>
                        Entrenamiento Auditivo
                        <span style={{ marginLeft: 8, fontWeight: 400, color: '#7f8c8d', fontSize: '0.8rem' }}>Individual</span>
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#95a5a6', marginTop: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={10} />{fmtFecha(inf.fecha)}
                    </div>
                </div>

                {/* Chips de jugadores */}
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    {jugadores.map((j, i) => (
                        <span key={i}
                            onClick={e => { e.stopPropagation(); onBuscarJugador?.(j.nombre); }}
                            title={`Ver todos los resultados de ${j.nombre}`}
                            style={{ padding: '2px 8px', borderRadius: 20, background: '#e0f2fe', fontSize: '0.72rem', color: '#0369a1', cursor: 'pointer', fontWeight: 600 }}>
                            {j.nombre}{j.curso ? ` · ${j.curso}` : ''}
                        </span>
                    ))}
                </div>

                {/* Total pts */}
                {jugadores[0] && (
                    <span style={{ padding: '3px 10px', borderRadius: 20, background: '#f0fdf4', color: '#15803d', fontWeight: 800, fontSize: '0.82rem', flexShrink: 0 }}>
                        {jugadores[0].puntuacionTotal ?? '—'} pts
                    </span>
                )}
                {/* Ejercicios */}
                {jugadores[0]?.ejerciciosCompletados != null && (
                    <span style={{ padding: '3px 9px', borderRadius: 20, background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: '0.78rem', flexShrink: 0 }}>
                        {jugadores[0].ejerciciosCompletados} ejerc.
                    </span>
                )}

                {/* Borrar */}
                {!modoSeleccion && (
                    <button onClick={e => { e.stopPropagation(); setConfirmar(true); }}
                        style={{ padding: '4px 7px', borderRadius: 7, border: '1px solid #fdd', background: '#fdecea', color: '#e74c3c', cursor: 'pointer', flexShrink: 0 }}
                        title="Eliminar informe"><Trash2 size={13} /></button>
                )}
                {!modoSeleccion && (expandido ? <ChevronUp size={16} color="#aaa" /> : <ChevronDown size={16} color="#aaa" />)}
            </div>

            {/* Confirmación borrado */}
            {confirmar && (
                <div style={{ background: '#fdecea', borderTop: '1px solid #fdd', padding: '10px 15px', display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c" />
                    <span style={{ flex: 1, color: '#c0392b' }}>¿Eliminar este informe? Esta acción no se puede deshacer.</span>
                    <button onClick={() => { setConfirmar(false); handleBorrar(); }} disabled={borrando2}
                        style={{ padding: '4px 12px', borderRadius: 7, border: 'none', background: '#e74c3c', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem' }}>
                        {borrando2 ? 'Borrando…' : 'Eliminar'}
                    </button>
                    <button onClick={() => setConfirmar(false)}
                        style={{ padding: '4px 10px', borderRadius: 7, border: '1px solid #ddd', background: 'white', cursor: 'pointer', fontSize: '0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background: '#e8f5e9', padding: '8px 15px', fontSize: '0.8rem', color: '#27ae60', display: 'flex', alignItems: 'center', gap: 6 }}><CheckCircle size={13} />Eliminado</div>}

            {/* Detalle expandido */}
            {expandido && (
                <div style={{ borderTop: '1px solid #f0f0f0', padding: '14px 16px' }}>
                    {jugadores.map((jugador, ji) => {
                        const detalle = jugador.detalle || [];
                        const puntosValidos = detalle.filter(e => !e.sinPuntos);
                        const totalPts = puntosValidos.reduce((s, e) => s + (e.puntos || 0), 0);
                        const maxPts   = puntosValidos.length * 10;
                        const pct      = maxPts > 0 ? Math.round(totalPts / maxPts * 100) : 0;

                        return (
                            <div key={ji} style={{ marginBottom: ji < jugadores.length - 1 ? 20 : 0 }}>
                                {/* Resumen jugador */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, padding: '8px 12px', background: '#f8fafc', borderRadius: 9, flexWrap: 'wrap' }}>
                                    <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.9rem' }}>{jugador.nombre}</span>
                                    {jugador.curso && <span style={{ color: '#64748b', fontSize: '0.8rem' }}>{jugador.curso}</span>}
                                    <span style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                                        <span style={{ fontWeight: 700, color: '#0369a1', fontSize: '0.85rem' }}>{jugador.puntuacionTotal ?? totalPts} pts totales</span>
                                        <span style={{ fontWeight: 700, color: '#64748b', fontSize: '0.82rem' }}>{detalle.length} ejercicios</span>
                                        {maxPts > 0 && (
                                            <span style={{ padding: '2px 8px', borderRadius: 12, background: pct >= 80 ? '#f0fdf4' : pct >= 50 ? '#fffbeb' : '#fef2f2', color: pct >= 80 ? '#15803d' : pct >= 50 ? '#b45309' : '#dc2626', fontWeight: 700, fontSize: '0.78rem' }}>
                                                {pct}%
                                            </span>
                                        )}
                                    </span>
                                </div>

                                {/* Tabla de ejercicios */}
                                {detalle.length > 0 ? (
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                                        <thead>
                                            <tr style={{ background: '#f1f5f9' }}>
                                                <th style={{ padding: '6px 10px', textAlign: 'left', fontWeight: 700, color: '#475569', fontSize: '0.72rem', borderRadius: '6px 0 0 0' }}>Ejercicio</th>
                                                <th style={{ padding: '6px 10px', textAlign: 'center', fontWeight: 700, color: '#475569', fontSize: '0.72rem' }}>Intentos</th>
                                                <th style={{ padding: '6px 10px', textAlign: 'center', fontWeight: 700, color: '#475569', fontSize: '0.72rem', borderRadius: '0 6px 0 0' }}>Puntuación</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {detalle.map((e, ei) => (
                                                <tr key={ei} style={{ borderTop: '1px solid #f1f5f9', background: ei % 2 === 0 ? 'white' : '#fafafa' }}>
                                                    <td style={{ padding: '7px 10px', color: '#334155', fontWeight: 600 }}>
                                                        🎵 Ejercicio {e.ejercicio ?? ei + 1}
                                                    </td>
                                                    <td style={{ padding: '7px 10px', textAlign: 'center', color: '#64748b' }}>
                                                        {e.intentos ?? '—'} {e.intentos === 1 ? 'intento' : 'intentos'}
                                                    </td>
                                                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>
                                                        <span style={{ padding: '3px 10px', borderRadius: 12, background: puntoBg(e.puntos, e.sinPuntos), color: puntoColor(e.puntos, e.sinPuntos), fontWeight: 700, fontSize: '0.82rem' }}>
                                                            {e.sinPuntos ? 'sin pts' : `+${e.puntos ?? 0} pts`}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            <tr style={{ borderTop: '2px solid #e2e8f0', background: '#f8fafc' }}>
                                                <td style={{ padding: '7px 10px', fontWeight: 700, color: '#1e293b', fontSize: '0.8rem' }}>TOTAL</td>
                                                <td style={{ padding: '7px 10px', textAlign: 'center', color: '#64748b', fontWeight: 600 }}>
                                                    {detalle.reduce((s, e) => s + (e.intentos || 0), 0)} intentos
                                                </td>
                                                <td style={{ padding: '7px 10px', textAlign: 'center' }}>
                                                    <span style={{ padding: '3px 10px', borderRadius: 12, background: pct >= 80 ? '#f0fdf4' : pct >= 50 ? '#fffbeb' : '#fef2f2', color: pct >= 80 ? '#15803d' : pct >= 50 ? '#b45309' : '#dc2626', fontWeight: 800, fontSize: '0.82rem' }}>
                                                        {jugador.puntuacionTotal ?? totalPts} pts
                                                    </span>
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                ) : (
                                    <div style={{ color: '#94a3b8', fontSize: '0.82rem', padding: '8px 10px' }}>Sin detalle de ejercicios.</div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

// ─── Tarjeta especial para Story Cubes ───────────────────────────────────────
const StoryCubesCard = ({ inf, onBorrar, borrando, borradoOk, onAgregarAGrupo, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [confirmar, setConfirmar] = useState(false);
    const historia = inf.historia || [];
    const autores  = [...new Set(historia.map(s => s.autor))];

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #e8d5f5', transition:'border 0.1s' }}>

            {/* Cabecera */}
            <div onClick={modoSeleccion ? onSeleccionar : undefined} style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor: modoSeleccion ? 'pointer' : 'default', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}}
                        onClick={e=>e.stopPropagation()}
                        style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>🎲</span>
                <div style={{ flex:1, minWidth:100 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        Story Cubes
                        <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.8rem' }}>Colaborativo Online</span>
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1, display:'flex', alignItems:'center', gap:4 }}>
                        <Clock size={10}/>{fmtFecha(inf.fecha)}
                        {inf.nombreEnviador && <span style={{ marginLeft:6 }}>· Enviado por <strong>{inf.nombreEnviador}</strong>{inf.cursoEnviador ? ` (${inf.cursoEnviador})` : ''}</span>}
                    </div>
                </div>
                {/* Autores */}
                <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                    {autores.map((a,i) => (
                        <span key={i} onClick={e=>{ e.stopPropagation(); onBuscarJugador?.(a); }}
                            style={{ padding:'2px 7px', borderRadius:20, background:'#f3e8fd', fontSize:'0.72rem', color:'#8e44ad', cursor:'pointer' }}
                            title={`Ver todos los resultados de ${a}`}>{a}</span>
                    ))}
                </div>
                <span style={{ padding:'3px 9px', borderRadius:20, background:'#f3e8fd', color:'#8e44ad', fontWeight:700, fontSize:'0.8rem', flexShrink:0 }}>
                    {historia.length} fragmentos
                </span>
                {!modoSeleccion && (
                    <button
                        onClick={e=>{ e.stopPropagation(); onAgregarAGrupo?.(); }}
                        style={{ padding:'4px 9px', borderRadius:7, border:'1px solid #c8e6c9', background:'#e8f5e9', color:'#27ae60', cursor:'pointer', flexShrink:0, fontWeight:600, fontSize:'0.75rem', display:'flex', alignItems:'center', gap:4 }}
                        title="Añadir calificación a un grupo"
                    >
                        <Users size={12}/> Añadir a grupo
                    </button>
                )}
                {!modoSeleccion && (
                    <button
                        onClick={e=>{ e.stopPropagation(); setConfirmar(true); }}
                        style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }}
                        title="Eliminar informe"
                    ><Trash2 size={13}/></button>
                )}
            </div>

            {/* Confirmación borrado */}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe? Esta acción no se puede deshacer.</span>
                    <button onClick={()=>{ setConfirmar(false); onBorrar(); }} disabled={borrando} style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>
                        {borrando?'Borrando…':'Eliminar'}
                    </button>
                    <button onClick={()=>setConfirmar(false)} style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}

            {/* Historia completa — siempre visible */}
            <div style={{ borderTop:'2px solid #f3e8fd', padding:'16px 18px', background:'#fdfaff' }}>
                <div style={{ fontWeight:700, color:'#8e44ad', fontSize:'0.8rem', textTransform:'uppercase', letterSpacing:1, marginBottom:14 }}>
                    📖 Historia completa
                </div>
                {historia.length === 0 ? (
                    <div style={{ color:'#95a5a6', fontStyle:'italic', fontSize:'0.85rem' }}>Sin fragmentos guardados.</div>
                ) : historia.map((seg, idx) => (
                    <div key={idx} style={{ marginBottom:14, background:'white', borderRadius:10, padding:'12px 14px', borderLeft:'4px solid #8e44ad', boxShadow:'0 1px 4px rgba(0,0,0,0.05)' }}>
                        {/* Autor */}
                        <div style={{ fontSize:'0.78rem', color:'#8e44ad', fontWeight:700, textTransform:'uppercase', letterSpacing:0.6, marginBottom:8 }}>
                            ✍️ <span onClick={()=>onBuscarJugador?.(seg.autor)} style={{ cursor:'pointer', borderBottom:'1px dotted #8e44ad' }} title="Ver todos sus resultados">{seg.autor}</span>
                        </div>
                        {/* Dados */}
                        {seg.dados?.length > 0 && (
                            <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:8 }}>
                                {seg.dados.map((d, i) => (
                                    <div key={i} style={{ width:44, height:44, background:'white', border:'2px solid #d6aef5', borderRadius:9, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:1, color:'#6c3483', boxShadow:'0 2px 6px rgba(142,68,173,0.12)' }}>
                                        <DiceIcon name={d} />
                                        <span style={{ fontSize:'0.5rem', color:'#a569bd', textTransform:'uppercase', letterSpacing:0.3 }}>{d}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                        {/* Texto */}
                        <div style={{ fontSize:'0.95rem', lineHeight:1.7, whiteSpace:'pre-wrap', fontStyle: seg.texto==='(sin texto)' ? 'italic' : 'normal', color: seg.texto==='(sin texto)' ? '#bdc3c7' : '#2c3e50' }}>
                            {seg.texto || '(sin texto)'}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// ─── Tarjeta especial para Juegos Musicales (Lluvia de Notas / Simón Dice) ────
const MusicGamesCard = ({ inf, onBorrar, borrando, borradoOk, modoSeleccion, seleccionado, onSeleccionar, onBuscarJugador }) => {
    const [expandido, setExpandido] = useState(false);
    const [confirmar, setConfirmar] = useState(false);
    const jugadores = inf.jugadores || [];
    const totalPts  = jugadores.reduce((s, j) => s + (j.puntos || 0), 0);

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border: seleccionado ? '2px solid #1565C0' : '1.5px solid #ddd4fe', transition:'border 0.1s' }}>

            {/* Cabecera */}
            <div onClick={modoSeleccion ? onSeleccionar : () => setExpandido(p => !p)}
                style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', cursor:'pointer', background: seleccionado ? '#f0f4ff' : 'white' }}>
                {modoSeleccion && (
                    <input type="checkbox" checked={seleccionado} onChange={e=>{e.stopPropagation();onSeleccionar();}}
                        onClick={e=>e.stopPropagation()}
                        style={{ width:17, height:17, cursor:'pointer', accentColor:'#1565C0', flexShrink:0 }}/>
                )}
                <span style={{ fontSize:'1.4rem' }}>🎼</span>
                <div style={{ flex:1, minWidth:120 }}>
                    <div style={{ fontWeight:700, color:'#1e293b', fontSize:'0.92rem' }}>
                        Juegos Musicales
                        <span style={{ marginLeft:8, fontWeight:400, color:'#7f8c8d', fontSize:'0.8rem' }}>Individual</span>
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:1, display:'flex', alignItems:'center', gap:4 }}>
                        <Clock size={10}/>{fmtFecha(inf.fecha)}
                    </div>
                </div>
                {/* Chips jugadores */}
                <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                    {jugadores.map((j,i) => (
                        <span key={i} onClick={e=>{ e.stopPropagation(); onBuscarJugador?.(j.nombre); }}
                            title={`Ver todos los resultados de ${j.nombre}`}
                            style={{ padding:'2px 8px', borderRadius:20, background:'#ede9fe', fontSize:'0.72rem', color:'#7c3aed', cursor:'pointer', fontWeight:600 }}>
                            {j.nombre}{j.curso ? ` · ${j.curso}` : ''}
                        </span>
                    ))}
                </div>
                <span style={{ padding:'3px 10px', borderRadius:20, background:'#ede9fe', color:'#6d28d9', fontWeight:800, fontSize:'0.82rem', flexShrink:0 }}>
                    {totalPts} pts
                </span>
                {!modoSeleccion && (
                    <button onClick={e=>{ e.stopPropagation(); setConfirmar(true); }}
                        style={{ padding:'4px 7px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer', flexShrink:0 }}
                        title="Eliminar informe"><Trash2 size={13}/></button>
                )}
                {!modoSeleccion && (expandido ? <ChevronUp size={16} color="#aaa"/> : <ChevronDown size={16} color="#aaa"/>)}
            </div>

            {/* Confirmación borrado */}
            {confirmar && (
                <div style={{ background:'#fdecea', borderTop:'1px solid #fdd', padding:'10px 15px', display:'flex', alignItems:'center', gap:10, fontSize:'0.83rem' }}>
                    <AlertTriangle size={14} color="#e74c3c"/>
                    <span style={{ flex:1, color:'#c0392b' }}>¿Eliminar este informe? Esta acción no se puede deshacer.</span>
                    <button onClick={()=>{ setConfirmar(false); onBorrar(); }} disabled={borrando}
                        style={{ padding:'4px 12px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.8rem' }}>
                        {borrando?'Borrando…':'Eliminar'}
                    </button>
                    <button onClick={()=>setConfirmar(false)}
                        style={{ padding:'4px 10px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.8rem' }}>Cancelar</button>
                </div>
            )}
            {borradoOk && <div style={{ background:'#e8f5e9', padding:'8px 15px', fontSize:'0.8rem', color:'#27ae60', display:'flex', alignItems:'center', gap:6 }}><CheckCircle size={13}/>Eliminado</div>}

            {/* Detalle expandido */}
            {expandido && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'14px 16px' }}>
                    {jugadores.map((jugador, ji) => {
                        const partidas = jugador.partidas || [];
                        const total = jugador.puntos ?? partidas.reduce((s, p) => s + (p.puntos || 0), 0);
                        return (
                            <div key={ji} style={{ marginBottom: ji < jugadores.length - 1 ? 18 : 0 }}>
                                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10, padding:'8px 12px', background:'#faf5ff', borderRadius:9, flexWrap:'wrap' }}>
                                    <span style={{ fontWeight:700, color:'#1e293b', fontSize:'0.9rem' }}>{jugador.nombre}</span>
                                    {jugador.curso && <span style={{ color:'#64748b', fontSize:'0.8rem' }}>{jugador.curso}</span>}
                                    <span style={{ marginLeft:'auto', fontWeight:800, color:'#7c3aed', fontSize:'0.88rem' }}>{total} pts totales</span>
                                </div>
                                {partidas.length > 0 ? (
                                    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.82rem' }}>
                                        <thead>
                                            <tr style={{ background:'#f5f3ff' }}>
                                                <th style={{ textAlign:'left', padding:'5px 8px', fontWeight:600, color:'#6d28d9', fontSize:'0.72rem', borderRadius:'6px 0 0 0' }}>Juego</th>
                                                <th style={{ textAlign:'center', padding:'5px 8px', fontWeight:600, color:'#6d28d9', fontSize:'0.72rem' }}>Puntos</th>
                                                <th style={{ textAlign:'center', padding:'5px 8px', fontWeight:600, color:'#6d28d9', fontSize:'0.72rem', borderRadius:'0 6px 0 0' }}>Nivel</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {partidas.map((p, pi) => (
                                                <tr key={pi} style={{ borderTop:'1px solid #f5f3ff', background: pi%2===0?'white':'#fdfaff' }}>
                                                    <td style={{ padding:'6px 8px', color:'#2c3e50', fontWeight:600 }}>
                                                        <span style={{ marginRight:6 }}>{p.emoji}</span>{p.juego}
                                                    </td>
                                                    <td style={{ padding:'6px 8px', textAlign:'center', color:'#7c3aed', fontWeight:700 }}>{p.puntos}</td>
                                                    <td style={{ padding:'6px 8px', textAlign:'center', color:'#64748b' }}>{p.nivel ?? '—'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            <tr style={{ borderTop:'2px solid #ede9fe', fontWeight:700, background:'#f5f3ff' }}>
                                                <td style={{ padding:'6px 8px', color:'#2c3e50', fontSize:'0.78rem' }}>TOTAL</td>
                                                <td style={{ padding:'6px 8px', textAlign:'center', color:'#7c3aed' }}>{total}</td>
                                                <td/>
                                            </tr>
                                        </tfoot>
                                    </table>
                                ) : (
                                    <div style={{ color:'#95a5a6', fontSize:'0.82rem', padding:'6px 8px' }}>Sin detalle de partidas.</div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

// ─── Ritmo Card ───────────────────────────────────────────────────────────────

const RitmoCard = ({ ritmo }) => {
    const [playing,   setPlaying]   = useState(false);
    const [pulso,     setPulso]     = useState(-1);
    const [bpm,       setBpm]       = useState(ritmo.bpm || 120);
    const [expandido, setExpandido] = useState(false);
    const gridRef = useRef(ritmo.grid);
    useEffect(() => { gridRef.current = ritmo.grid; }, [ritmo.grid]);

    useEffect(() => {
        if (!playing) { setPulso(-1); return; }
        const ms = Math.round(60000 / bpm / 4);
        const id = setInterval(() => {
            setPulso(p => {
                const next = (p + 1) % PASOS;
                gridRef.current?.forEach((fila, i) => { if (fila[next]) INSTRUMENTOS_SEQ[i].play(); });
                return next;
            });
        }, ms);
        return () => clearInterval(id);
    }, [playing, bpm]);

    const participantes = ritmo.participantes || [];
    const fecha = ritmo.creadoEn?.toDate ? ritmo.creadoEn.toDate() : ritmo.creadoEn ? new Date(ritmo.creadoEn) : null;

    return (
        <div style={{ background:'white', borderRadius:13, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border:'1px solid #f0f0f0' }}>
            <div style={{ padding:'11px 15px', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                <span style={{ fontSize:'1.3rem' }}>🥁</span>
                <div style={{ flex:1, minWidth:120 }}>
                    <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.92rem' }}>
                        Ritmo colaborativo
                        <span style={{ marginLeft:8, color:'#7f8c8d', fontSize:'0.78rem', fontWeight:400 }}>
                            {participantes.length} participante{participantes.length !== 1 ? 's' : ''}
                        </span>
                    </div>
                    <div style={{ fontSize:'0.74rem', color:'#95a5a6', marginTop:2 }}>
                        {participantes.map(p => p.nombre).join(' · ')}
                        {fecha ? ' · ' + fmtFecha(fecha) : ''}
                    </div>
                </div>

                <button
                    onClick={() => setPlaying(p => !p)}
                    style={{ padding:'6px 18px', borderRadius:8, border:'none', background: playing ? '#e74c3c' : '#27ae60', color:'white', fontWeight:700, cursor:'pointer', fontSize:'0.85rem', flexShrink:0 }}
                >
                    {playing ? '⏹' : '▶'}
                </button>

                <div style={{ display:'flex', alignItems:'center', gap:6, minWidth:140 }}>
                    <span style={{ fontSize:'0.72rem', color:'#7f8c8d', whiteSpace:'nowrap' }}>
                        BPM <b style={{ color:'#e67e22' }}>{bpm}</b>
                    </span>
                    <input type="range" min="60" max="200" value={bpm}
                        onChange={e => setBpm(Number(e.target.value))}
                        style={{ width:80, accentColor:'#e67e22', cursor:'pointer' }} />
                </div>

                <button
                    onClick={() => setExpandido(e => !e)}
                    style={{ padding:'4px 10px', borderRadius:6, border:'1px solid #ddd', background:'#f8f9fa', cursor:'pointer', fontSize:'0.78rem', color:'#555', flexShrink:0 }}
                >
                    {expandido ? '▲ Ocultar' : '▼ Ver grid'}
                </button>
            </div>

            {playing && (
                <div style={{ display:'flex', gap:2, padding:'0 15px 8px' }}>
                    {Array.from({ length: PASOS }, (_, i) => (
                        <div key={i} style={{ flex:1, height:3, borderRadius:2, background: pulso === i ? '#e67e22' : i % 4 === 0 ? '#ddd' : '#f0f0f0', transition:'background 0.05s' }} />
                    ))}
                </div>
            )}

            {expandido && (
                <div style={{ borderTop:'1px solid #f0f0f0', padding:'12px 15px', overflowX:'auto' }}>
                    <MiniGrid grid={ritmo.grid || []} pulso={pulso} />
                </div>
            )}
        </div>
    );
};

const MiniGrid = ({ grid, pulso }) => (
    <div style={{ minWidth:440 }}>
        <div style={{ display:'flex', gap:2, marginBottom:5, paddingLeft:58 }}>
            {Array.from({ length: PASOS }, (_, i) => (
                <div key={i} style={{ flex:1, height:3, borderRadius:2, background: pulso === i ? '#e67e22' : i % 4 === 0 ? '#d0d0d0' : '#ececec' }} />
            ))}
        </div>
        {INSTRUMENTOS_SEQ.map((inst, fi) => (
            <div key={inst.nombre} style={{ display:'flex', alignItems:'center', gap:2, marginBottom:3 }}>
                <div style={{ width:54, flexShrink:0, display:'flex', alignItems:'center', gap:3 }}>
                    <span style={{ fontSize:14 }}>{inst.emoji}</span>
                    <span style={{ color:inst.color, fontSize:'0.62rem', fontWeight:700 }}>{inst.nombre}</span>
                </div>
                {(grid[fi] || Array(PASOS).fill(false)).map((activa, ci) => (
                    <div key={ci} style={{
                        flex:1, height:22, borderRadius:3,
                        background: activa ? inst.color : pulso === ci ? '#e8e8e8' : ci % 4 === 0 ? '#efefef' : '#f7f7f7',
                        outline: pulso === ci && !activa ? `1.5px solid ${inst.color}40` : 'none',
                        transition:'background 0.05s',
                    }} />
                ))}
            </div>
        ))}
        <div style={{ display:'flex', gap:2, marginTop:3, paddingLeft:58 }}>
            {Array.from({ length: PASOS }, (_, i) => (
                <div key={i} style={{ flex:1, textAlign:'center', fontSize:'0.52rem', color: i % 4 === 0 ? '#e67e22' : '#bbb', fontWeight: i % 4 === 0 ? 700 : 400 }}>
                    {i % 4 === 0 ? String(i / 4 + 1) : '·'}
                </div>
            ))}
        </div>
    </div>
);

const RankingCard = ({ r }) => (
    <div style={{ background:'white', borderRadius:11, padding:'10px 14px', boxShadow:'0 1px 5px rgba(0,0,0,0.05)', display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', border:'1px solid #f0f0f0' }}>
        <span style={{ fontSize:'1.1rem' }}>{tipoIcon(r._tipoJuego)}</span>
        <div style={{ flex:1, minWidth:80 }}>
            <div style={{ fontWeight:700, color:'#2c3e50', fontSize:'0.85rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:200 }} title={r._recursoTitulo}>{r._recursoTitulo}</div>
            <div style={{ fontSize:'0.72rem', color:'#95a5a6' }}>{tipoLabel(r._tipoJuego)} · {r.categoria||'General'}</div>
        </div>
        <div style={{ textAlign:'right' }}>
            <div style={{ fontWeight:700, color:'#2c3e50' }}>{r.jugador}</div>
            <div style={{ fontSize:'0.72rem', color:'#7f8c8d' }}>{r.aciertos ?? r.puntuacion ?? '—'} pts · {fmtFecha(r.fecha)}</div>
        </div>
    </div>
);
