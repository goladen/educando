// ─────────────────────────────────────────────────────────────────────────────
//  «📁 Mis fichas guardadas» al final del inicio del centro de PDF (solo con sesión):
//  las fichas del profesor de TODOS los centros de fichas (Math World y materias)
//  y, arriba, las que se ha enviado con su código de profesor sin iniciar sesión
//  (fichas/guardarFichaSinSesion.jsx), para pasarlas a sus fichas con un clic.
//  Al abrir una se monta su centro de fichas encima (BotonFichas) en la vista de
//  la ficha: PDF del alumno, soluciones, pizarra y «✏️ Editar mi ficha».
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import BotonFichas from '../components/BotonFichas';
import { fichasEnviadas, TarjetaFichaEnviada } from '../fichas/guardarFichaSinSesion';

// Colecciones de fichas guardadas (si se crea un centro de fichas nuevo, añadirlo aquí)
export const CENTROS_FICHAS = [
    { col: 'fichas_mates', abrir: {}, nombre: 'Matemáticas', emoji: '📐', color: '#7b1fa2' },
    { col: 'fichas_sintaxis', abrir: { materia: 'sintaxis' }, nombre: 'Lengua', emoji: '📖', color: '#c2185b' },
    { col: 'fichas_biologia', abrir: { materia: 'biologia' }, nombre: 'Biología', emoji: '🔬', color: '#2e7d32' },
    { col: 'fichas_geografia', abrir: { materia: 'geografia' }, nombre: 'Geografía', emoji: '🌍', color: '#0277bd' },
    { col: 'fichas_historia', abrir: { materia: 'historia' }, nombre: 'Historia', emoji: '🏛️', color: '#8d6e63' },
    { col: 'fichas_ingles', abrir: { materia: 'ingles' }, nombre: 'Inglés', emoji: '🇬🇧', color: '#1565c0' },
    { col: 'fichas_frances', abrir: { materia: 'frances' }, nombre: 'Francés', emoji: '🇫🇷', color: '#3949ab' },
    { col: 'fichas_musica', abrir: { materia: 'musica' }, nombre: 'Música', emoji: '🎵', color: '#6a1b9a' },
    { col: 'fichas_enigmic', abrir: { app: 'enigmic' }, nombre: 'Enigmic', emoji: '🕵️', color: '#7c3aed' },
    { col: 'fichas_pasatiempos', abrir: { app: 'pasatiempos' }, nombre: 'Pasatiempos', emoji: '🔎', color: '#6d28d9' },
];

const MAX = 12;
const ms = (t) => t?.toMillis?.() || (t?.seconds ? t.seconds * 1000 : 0);

export default function MisFichasPdf({ uid }) {
    const [fichas, setFichas] = useState(null);
    const [enviadas, setEnviadas] = useState([]);
    const [abierta, setAbierta] = useState(null); // { abrir, id }
    const [texto, setTexto] = useState('');
    const [todas, setTodas] = useState(false);
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        let vivo = true;
        Promise.all(CENTROS_FICHAS.map((c) => getDocs(query(collection(db, c.col), where('uid', '==', uid)))
            .then((s) => s.docs.map((d) => ({ id: d.id, ...d.data(), centro: c })))
            .catch(() => [])))
            .then((listas) => { if (vivo) setFichas(listas.flat().sort((a, b) => ms(b.actualizada) - ms(a.actualizada))); });
        fichasEnviadas(uid).then((l) => { if (vivo) setEnviadas(l); }).catch(() => {});
        return () => { vivo = false; };
    }, [uid, recarga]);

    const filtradas = useMemo(() => {
        const t = texto.trim().toLowerCase();
        return (fichas || []).filter((f) => !t || `${f.titulo || ''} ${f.centro.nombre}`.toLowerCase().includes(t));
    }, [fichas, texto]);
    const visibles = todas || texto ? filtradas : filtradas.slice(0, MAX);

    if (fichas && !fichas.length && !enviadas.length) return null;

    return (
        <section style={{ marginTop: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#1e1b4b', fontWeight: 900 }}>📁 Mis fichas guardadas {fichas && <span style={{ color: '#94a3b8', fontWeight: 700 }}>({fichas.length})</span>}</h2>
                <span style={{ flex: 1 }} />
                {(fichas?.length || 0) > MAX && (
                    <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="🔎 Buscar en mis fichas…"
                        style={{ flex: '0 1 260px', minWidth: 0, padding: '8px 12px', borderRadius: 12, border: '2px solid #ddd6fe', fontSize: '0.9rem', fontFamily: 'inherit' }} />
                )}
            </div>

            {enviadas.length > 0 && (
                <div style={{ background: '#faf5ff', border: '2px dashed #c4b5fd', borderRadius: 16, padding: 12, marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontWeight: 800, color: '#5b21b6', fontSize: '0.9rem' }}>📨 Te las has enviado con tu código de profesor: guárdalas para tenerlas aquí</div>
                    {enviadas.map((inf) => <TarjetaFichaEnviada key={inf.id} inf={inf} onHecho={() => setRecarga((n) => n + 1)} />)}
                </div>
            )}

            {!fichas && <div style={{ color: '#6D28D9', fontWeight: 800, textAlign: 'center', padding: 20 }}>Cargando tus fichas…</div>}
            {fichas && texto && !filtradas.length && <div style={{ color: '#64748b', textAlign: 'center', padding: 14 }}>Ninguna ficha con esa búsqueda.</div>}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: 10 }}>
                {visibles.map((f) => (
                    <button key={`${f.centro.col}-${f.id}`} onClick={() => setAbierta({ abrir: f.centro.abrir, id: f.id })}
                        style={{ display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left', background: 'white', borderRadius: 14, padding: '12px 14px', border: 'none', borderLeft: `5px solid ${f.centro.color}`, boxShadow: '0 2px 10px rgba(0,0,0,0.07)', cursor: 'pointer', fontFamily: 'inherit' }}>
                        <span style={{ fontWeight: 900, color: '#0f172a' }}>{f.titulo || 'Ficha sin título'}</span>
                        <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            <span style={{ ...CHIP, background: `${f.centro.color}18`, color: f.centro.color }}>{f.centro.emoji} {f.centro.nombre}</span>
                            {f.nApartados > 0 && <span style={CHIP}>{f.nEjercicios || 1} ej. · {f.nApartados} apartados</span>}
                            {ms(f.actualizada) > 0 && <span style={CHIP}>{new Date(ms(f.actualizada)).toLocaleDateString('es-ES')}</span>}
                        </span>
                        <span style={{ color: '#6D28D9', fontWeight: 800, fontSize: '0.84rem' }}>📄 Abrir: PDF, pizarra o editar ›</span>
                    </button>
                ))}
            </div>
            {!todas && !texto && filtradas.length > MAX && (
                <div style={{ textAlign: 'center', marginTop: 10 }}>
                    <button onClick={() => setTodas(true)} style={{ padding: '8px 18px', borderRadius: 18, border: '2px solid #6D28D9', background: 'white', color: '#6D28D9', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>Ver las {filtradas.length} fichas</button>
                </div>
            )}

            {abierta && <BotonFichas key={abierta.id} abiertoInicial {...abierta.abrir} fichaPublicaId={abierta.id} onCerrar={() => { setAbierta(null); setRecarga((n) => n + 1); }} />}
        </section>
    );
}

const CHIP = { fontSize: '0.72rem', padding: '2px 8px', borderRadius: 8, background: '#f1f5f9', color: '#475569', fontWeight: 700 };
