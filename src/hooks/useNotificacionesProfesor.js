// ─────────────────────────────────────────────────────────────────────────────
//  useNotificacionesProfesor
//  Notificaciones AGREGADAS para el profesor. Cada grupo genera UNA sola
//  notificación aunque haya muchos elementos nuevos:
//    · resultados  → informes_juegos con mi codigoProfesor
//    · preguntas   → preguntas_pendientes del trivial enviadas por alumnos
//    · buzon       → mail_questions: preguntas que envían los alumnos a mis
//                    recursos con el enlace ?c= (where profesorUid == mi uid)
//    · compartidos → recursos que otro profe ha compartido conmigo
//                    (resources.compartidoCon array-contains mi uid)
//    · apps        → novedades marcadas como app/actualización, filtradas por
//                    los intereses del profesor (users/{uid}.intereses)
//
//  El "ya visto" se guarda en users/{uid}.notifVisto = { resultados, preguntas, apps }
//  como milisegundos. La primera vez se sella con la fecha actual para no
//  inundar con el histórico.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import { db } from '../firebase';
import {
    collection, query, where, orderBy, limit, onSnapshot, doc, setDoc,
} from 'firebase/firestore';

export const CLAVES_NOTIF = ['resultados', 'preguntas', 'apps', 'compartidos', 'buzon', 'escape'];

// Intereses disponibles (los mismos que usa el admin al publicar una novedad).
// Son las materias de la vista «Por Materia» de la página principal
// (MATERIAS de LandingGames3). Además el profe puede escribir «Otros» en
// users/{uid}.interesesOtros.
export const INTERESES = [
    { id: 'mates',    label: 'Matemáticas',           emoji: '🔢' },
    { id: 'lengua',   label: 'Lengua',                emoji: '📖' },
    { id: 'sociales', label: 'Geografía e Historia',  emoji: '🌍' },
    { id: 'fyq',      label: 'Física y Química',      emoji: '⚗️' },
    { id: 'biologia', label: 'Biología',              emoji: '🔬' },
    { id: 'musica',   label: 'Música',                emoji: '🎵' },
    { id: 'tecno',    label: 'Tecnología y robótica', emoji: '🤖' },
    { id: 'plastica', label: 'Plástica',              emoji: '🎨' },
    { id: 'idiomas',  label: 'Idiomas',               emoji: '🌐' },
    { id: 'edfisica', label: 'Educación Física',      emoji: '🏃' },
    { id: 'tutoria',  label: 'Tutoría y aula',        emoji: '🍎' },
];
const IDS_INTERESES = new Set(INTERESES.map(i => i.id));
// Ids antiguos que siguen valiendo: «Ciencias» se partió en FyQ y Biología.
// (infantil ya no es categoría → esos profes reciben el aviso.)
const ALIAS_INTERESES = { ciencias: ['fyq', 'biologia'] };

/** Intereses válidos (categorías actuales) a partir de una lista que puede tener ids antiguos. */
export function normalizarIntereses(ids = []) {
    const out = [];
    (ids || []).forEach(id => (ALIAS_INTERESES[id] || [id]).forEach(x => {
        if (IDS_INTERESES.has(x) && !out.includes(x)) out.push(x);
    }));
    return out;
}

/** ¿Tiene el profe los intereses rellenos? (alguna categoría actual o un «Otros» escrito) */
export const interesesCompletos = (perfil) =>
    normalizarIntereses(perfil?.intereses).length > 0 || !!String(perfil?.interesesOtros || '').trim();

export const ms = (f) => {
    if (!f) return 0;
    if (typeof f === 'number') return f;
    if (f.toMillis) return f.toMillis();
    if (f.seconds)  return f.seconds * 1000;
    const d = new Date(f);
    return isNaN(d) ? 0 : d.getTime();
};

export default function useNotificacionesProfesor(usuario) {
    const uid = usuario?.uid || null;

    const [perfil,    setPerfil]    = useState(null);   // { codigoProfesor, notifVisto, intereses }
    const [informes,  setInformes]  = useState([]);
    const [preguntas, setPreguntas] = useState([]);
    const [novedades, setNovedades] = useState([]);
    const [compartidos, setCompartidos] = useState([]);
    const [buzon, setBuzon] = useState([]);
    const [escape, setEscape] = useState([]); // solo admin: frases y preguntas enviadas para el escape del instituto
    const esAdmin = usuario?.email === 'goladen@gmail.com';

    // ── Perfil del profesor (código, vistos, intereses) ──────────────────────
    useEffect(() => {
        if (!uid) { setPerfil(null); return; }
        return onSnapshot(doc(db, 'users', uid), s => setPerfil(s.data() || {}), () => setPerfil({}));
    }, [uid]);

    const codigo    = perfil?.codigoProfesor || '';
    const visto     = perfil?.notifVisto || {};
    const intereses = normalizarIntereses(perfil?.intereses);
    // Profe sin intereses (o solo con categorías que ya no existen): aviso fijo
    const faltanIntereses = !!perfil && perfil.role !== 'alumno' && !interesesCompletos(perfil);

    // Sella la primera visita para no mostrar el histórico como "nuevo"
    const sellado = useRef({});
    useEffect(() => {
        if (!uid || !perfil) return;
        const faltan = CLAVES_NOTIF.filter(k => !visto[k] && !sellado.current[k]);
        if (!faltan.length) return;
        const ahora = Date.now();
        faltan.forEach(k => { sellado.current[k] = ahora; });
        setDoc(
            doc(db, 'users', uid),
            { notifVisto: Object.fromEntries(faltan.map(k => [k, ahora])) },
            { merge: true }
        ).catch(() => {});
    }, [uid, perfil]); // eslint-disable-line react-hooks/exhaustive-deps

    const desde = (k) => visto[k] || sellado.current[k] || Date.now();

    // ── 1. Resultados nuevos en Informes de Juegos ───────────────────────────
    useEffect(() => {
        if (!uid || !codigo) { setInformes([]); return; }
        const q = query(collection(db, 'informes_juegos'), where('codigoProfesor', '==', codigo));
        return onSnapshot(q, snap => {
            setInformes(snap.docs.map(d => {
                const x = d.data();
                return {
                    id: d.id,
                    fecha: ms(x.fecha),
                    juego: x.tipo || x.juego || x.tipoJuego || '',
                    jugador: x.jugadores?.[0]?.nombre || x.nombre || x.alumno || '',
                };
            }));
        }, () => setInformes([]));
    }, [uid, codigo]);

    // ── 2. Preguntas del trivial enviadas por alumnos ────────────────────────
    const [misTrivials, setMisTrivials] = useState([]);
    useEffect(() => {
        if (!uid) { setMisTrivials([]); return; }
        const q = query(collection(db, 'trivial_recursos'), where('creadorUid', '==', uid));
        return onSnapshot(
            q,
            snap => setMisTrivials(snap.docs.map(d => ({ id: d.id, titulo: d.data().titulo || 'Trivial' }))),
            () => setMisTrivials([])
        );
    }, [uid]);

    const trivialsKey = misTrivials.map(t => t.id).sort().join(',');
    useEffect(() => {
        if (!trivialsKey) { setPreguntas([]); return; }
        const mapa = {};
        const unsubs = misTrivials.map(t => onSnapshot(
            collection(db, 'trivial_recursos', t.id, 'preguntas_pendientes'),
            snap => {
                mapa[t.id] = snap.docs.map(d => {
                    const x = d.data();
                    return {
                        id: t.id + '/' + d.id,
                        fecha: ms(x.fechaCreacion || x.fecha),
                        autor: x.autor || x.enviadoPor || x.alumno || '',
                        recursoId: t.id,
                        recursoTitulo: t.titulo,
                    };
                });
                setPreguntas(Object.values(mapa).flat());
            },
            () => {}
        ));
        return () => unsubs.forEach(u => u());
    }, [trivialsKey]); // eslint-disable-line react-hooks/exhaustive-deps

    // ── 2a. Preguntas de alumnos en el buzón de mis recursos (mail_questions) ─
    // Se borran del buzón cuando el profe guarda el recurso: mientras sigan ahí y
    // sean posteriores al «visto», avisan.
    useEffect(() => {
        if (!uid) { setBuzon([]); return; }
        const q = query(collection(db, 'mail_questions'), where('profesorUid', '==', uid));
        return onSnapshot(q, snap => setBuzon(snap.docs.map(d => {
            const x = d.data();
            return {
                id: d.id,
                fecha: ms(x.fechaEnvio),
                autor: x.studentName || x.preguntas?.[0]?.studentName || '',
                n: (x.preguntas || []).length,
                recursoId: x.recursoId,
                recursoTitulo: x.recursoTitulo || 'tu recurso',
            };
        })), () => setBuzon([]));
    }, [uid]);

    // ── 2c. Solo admin: frases + pregunta enviadas para los regalos del escape del instituto (pendientes de aprobar)
    useEffect(() => {
        if (!uid || !esAdmin) { setEscape([]); return; }
        const q = query(collection(db, 'escape_cole_envios'), where('estado', '==', 'pendiente'));
        return onSnapshot(q, snap => setEscape(snap.docs.map(d => {
            const x = d.data();
            return { id: d.id, fecha: ms(x.fecha), autor: x.nombre || '', curso: x.curso || '' };
        })), () => setEscape([]));
    }, [uid, esAdmin]);

    // ── 2b. Recursos compartidos conmigo por otros profes ────────────────────
    useEffect(() => {
        if (!uid) { setCompartidos([]); return; }
        const q = query(collection(db, 'resources'), where('compartidoCon', 'array-contains', uid));
        return onSnapshot(q, snap => setCompartidos(snap.docs.map(d => {
            const x = d.data();
            const inf = x.compartidoInfo?.[uid] || {};
            return {
                id: d.id,
                fecha: ms(inf.fecha),
                titulo: x.titulo || 'Recurso',
                autor: inf.porNombre || x.profesorNombre || '',
                tipo: x.tipo || '',
                tipoJuego: x.tipoJuego || '',
                format: x.format || '',
            };
        }).filter(r => r.fecha)), () => setCompartidos([]));
    }, [uid]);

    // ── 3. Apps nuevas / actualizadas según intereses ────────────────────────
    useEffect(() => {
        const q = query(collection(db, 'novedades'), orderBy('fecha', 'desc'), limit(40));
        return onSnapshot(q, snap => setNovedades(
            snap.docs.map(d => ({ id: d.id, ...d.data(), _ms: ms(d.data().fecha) }))
                .filter(n => n.tipo === 'app' || n.tipo === 'actualizacion')
        ), () => setNovedades([]));
    }, []);

    const encajaIntereses = (n) => {
        const cats = normalizarIntereses(n.categorias);
        if (!cats.length) return true;               // novedad general → para todos
        if (!intereses.length) return true;          // sin intereses → lo ve todo
        return cats.some(c => intereses.includes(c));
    };

    // ── Agregados: UNA notificación por grupo ────────────────────────────────
    const nuevosInformes  = informes.filter(i => i.fecha > desde('resultados'));
    const nuevasPreguntas = preguntas.filter(p => p.fecha > desde('preguntas'));
    const nuevasApps      = novedades.filter(n => n._ms > desde('apps') && encajaIntereses(n));
    const nuevosBuzon     = buzon.filter(b => b.fecha > desde('buzon')).sort((a, b) => b.fecha - a.fecha);
    const nuevosEscape    = escape.filter(e => e.fecha > desde('escape')).sort((a, b) => b.fecha - a.fecha);
    const nuevosCompart   = compartidos.filter(r => r.fecha > desde('compartidos')).sort((a, b) => b.fecha - a.fecha);

    const marcarVisto = async (clave) => {
        if (!uid) return;
        try {
            await setDoc(doc(db, 'users', uid), { notifVisto: { [clave]: Date.now() } }, { merge: true });
        } catch (_) {}
    };

    const grupos = [];
    // No se puede «marcar como visto»: desaparece al guardar los intereses en Mi perfil
    if (faltanIntereses) grupos.push({
        clave: 'intereses',
        emoji: '🎯',
        titulo: 'Completa tus intereses',
        detalle: 'Indica qué materias te interesan en Mi perfil: así te avisaremos cuando haya una herramienta nueva de tu área.',
        fecha: Date.now(),
        items: [],
    });
    if (nuevosInformes.length) grupos.push({
        clave: 'resultados',
        emoji: '📊',
        titulo: nuevosInformes.length === 1
            ? 'Tienes 1 resultado nuevo'
            : `Tienes ${nuevosInformes.length} resultados nuevos`,
        detalle: resumenAlumnos(nuevosInformes.map(i => i.jugador)),
        fecha: Math.max(...nuevosInformes.map(i => i.fecha)),
        items: nuevosInformes,
    });
    if (nuevasPreguntas.length) grupos.push({
        clave: 'preguntas',
        emoji: '❓',
        titulo: nuevasPreguntas.length === 1
            ? '1 pregunta nueva para tu Trivial'
            : `${nuevasPreguntas.length} preguntas nuevas para tu Trivial`,
        detalle: resumenAlumnos(nuevasPreguntas.map(p => p.autor))
            || [...new Set(nuevasPreguntas.map(p => p.recursoTitulo))].join(', '),
        fecha: Math.max(...nuevasPreguntas.map(p => p.fecha)),
        items: nuevasPreguntas,
    });
    if (nuevosBuzon.length) {
        const n = nuevosBuzon.reduce((a, b) => a + (b.n || 0), 0);
        grupos.push({
            clave: 'buzon',
            emoji: '📬',
            titulo: n === 1 ? 'Tus alumnos te han enviado 1 pregunta' : `Tus alumnos te han enviado ${n} preguntas`,
            detalle: [resumenAlumnos(nuevosBuzon.map(b => b.autor)),
                [...new Set(nuevosBuzon.map(b => `«${b.recursoTitulo}»`))].slice(0, 3).join(', ')].filter(Boolean).join(' · '),
            fecha: nuevosBuzon[0].fecha,
            items: nuevosBuzon,   // el más reciente primero
        });
    }
    if (nuevosEscape.length) grupos.push({
        clave: 'escape',
        emoji: '🎄',
        titulo: nuevosEscape.length === 1
            ? '1 frase nueva para el escape de Navidad'
            : `${nuevosEscape.length} frases nuevas para el escape de Navidad`,
        detalle: [resumenAlumnos(nuevosEscape.map(e => e.autor)), `${escape.length} pendiente${escape.length === 1 ? '' : 's'} de aprobar`].filter(Boolean).join(' · '),
        fecha: nuevosEscape[0].fecha,
        items: nuevosEscape,
    });
    if (nuevosCompart.length) grupos.push({
        clave: 'compartidos',
        emoji: '🤝',
        titulo: nuevosCompart.length === 1
            ? 'Te han compartido 1 recurso'
            : `Te han compartido ${nuevosCompart.length} recursos`,
        detalle: nuevosCompart.slice(0, 3).map(r => r.autor ? `«${r.titulo}» de ${r.autor}` : `«${r.titulo}»`).join(' · '),
        fecha: Math.max(...nuevosCompart.map(r => r.fecha)),
        items: nuevosCompart,
    });
    if (nuevasApps.length) grupos.push({
        clave: 'apps',
        emoji: '🆕',
        titulo: nuevasApps.length === 1 ? 'Novedad en pikt.es' : `${nuevasApps.length} novedades en pikt.es`,
        detalle: nuevasApps.map(n => n.titulo).slice(0, 3).join(' · '),
        fecha: Math.max(...nuevasApps.map(n => n._ms)),
        items: nuevasApps,
    });

    return {
        grupos,                 // como mucho 3 entradas, una por tipo
        total: grupos.length,   // lo que suma la campanita
        marcarVisto,
        intereses,
        faltanIntereses,
        codigo,
    };
}

// "Ana, Luis y 3 más" — sin repetir nombres
function resumenAlumnos(nombres) {
    const l = [...new Set(nombres.filter(Boolean))];
    if (!l.length) return '';
    if (l.length <= 2) return l.join(' y ');
    return `${l[0]}, ${l[1]} y ${l.length - 2} más`;
}
