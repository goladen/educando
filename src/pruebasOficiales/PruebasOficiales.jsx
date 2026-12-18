// ─────────────────────────────────────────────────────────────────────────────
//  📑 Pruebas oficiales (/pruebas, tarjeta junto a «Generar en PDF»): en un solo
//  sitio las pruebas reales para practicar, proyectar, compartir y pasar a papel:
//    · 📋 Evaluación de diagnóstico de Aragón (4.º EP y 2.º ESO, mates y lengua)
//    · 🌍 PISA 4.º ESO (ítems liberados de matemáticas)
//    · 🎓 PAU / EvAU de Aragón (todas las asignaturas: PAU grupo="todas")
//    · 🖨️ En PDF (PruebasOficialesPdf, el mismo que sale en el Centro PDF)
//  Subvista en la URL: /pruebas?ver=diagnostico|pisa|pau|pdf (para compartir; se respeta /alumno/pruebas).
// ─────────────────────────────────────────────────────────────────────────────
import { lazy, Suspense, useState } from 'react';
import { PRUEBAS_DIAGNOSTICO, esPisa, URL_PRUEBAS_LIBERADAS } from '../diagnostico/pruebas';

const PruebasDiagnostico = lazy(() => import('../diagnostico/PruebasDiagnostico'));
const PruebasOficialesPdf = lazy(() => import('./PruebasOficialesPdf'));
const PAU = lazy(() => import('../pau/PAU'));

const VISTAS = ['inicio', 'diagnostico', 'pisa', 'pau', 'pdf'];
const COLOR = '#0f766e';
const preguntas = (lista) => lista.reduce((t, p) => t + p.partes.reduce((s, x) => s + x.items.length, 0), 0);

export default function PruebasOficiales({ onExit }) {
    const [vista, setVista] = useState(() => {
        try { const v = new URLSearchParams(window.location.search).get('ver'); return VISTAS.includes(v) ? v : 'inicio'; } catch { return 'inicio'; }
    });
    const [materia, setMateria] = useState('mates');          // diagnóstico: mates | lengua
    const [pdfDe, setPdfDe] = useState({ tipo: 'diagnostico', prueba: null });
    const [aviso, setAviso] = useState('');
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 700;

    const ir = (v) => {
        setVista(v);
        try { window.history.replaceState({}, '', v === 'inicio' ? window.location.pathname : `${window.location.pathname}?ver=${v}`); } catch { /* sin history */ }
        window.scrollTo?.(0, 0);
    };
    const abrirPdf = (prueba) => { setPdfDe({ tipo: prueba && esPisa(prueba) ? 'pisa' : 'diagnostico', prueba: prueba?.id || null }); ir('pdf'); };

    const compartir = async () => {
        const url = `${window.location.origin}/pruebas${vista === 'inicio' ? '' : `?ver=${vista}`}`;
        try { if (navigator.share) { await navigator.share({ title: 'Pruebas oficiales · PiKT', url }); return; } } catch { return; }
        try { await navigator.clipboard.writeText(url); setAviso('🔗 Enlace copiado'); setTimeout(() => setAviso(''), 2000); } catch { window.prompt('Copia el enlace:', url); }
    };

    // La PAU tiene su propia cabecera y su botón de volver
    if (vista === 'pau') return (
        <Suspense fallback={<Cargando />}>
            <PAU grupo="todas" onExit={() => ir('inicio')} />
        </Suspense>
    );

    const diag = PRUEBAS_DIAGNOSTICO.filter((p) => !esPisa(p));
    const pisa = PRUEBAS_DIAGNOSTICO.filter(esPisa);
    const TARJETAS = [
        { id: 'diagnostico', emoji: '📋', color: '#0f766e', nombre: 'Evaluación de diagnóstico (Aragón)',
            desc: `4.º de Primaria y 2.º de ESO, Matemáticas y Lengua (con audios). ${diag.length} pruebas · ${preguntas(diag)} preguntas con la solución paso a paso.`,
            chips: ['4.º EP', '2.º ESO', '2023-24 a 2025-26'] },
        { id: 'pisa', emoji: '🌍', color: '#0284c7', nombre: 'PISA · 4.º ESO',
            desc: `Ítems liberados de Matemáticas por bloques (aritmética y álgebra, geometría, funciones, estadística). ${pisa.length} bloques · ${preguntas(pisa)} preguntas.`,
            chips: ['4.º ESO', 'OCDE / INEE'] },
        { id: 'pau', emoji: '🎓', color: '#4f46e5', nombre: 'PAU / EvAU (Aragón)',
            desc: 'Exámenes reales de Matemáticas II y CCSS, Física, Química, Inglés, Francés, Lengua y Biología: por examen o por tipo de ejercicio, simulacro cronometrado, soluciones y criterios.',
            chips: ['2.º Bachillerato', '2025 · 2026 · modelos 2027'] },
        { id: 'pdf', emoji: '🖨️', color: '#6D28D9', nombre: 'Generar en PDF',
            desc: 'Cuadernillo en papel de las partes que elijas (diagnóstico y PISA) o exámenes de la PAU, con la cabecera de tu centro y hoja de soluciones.',
            chips: ['Con soluciones', 'Cabecera del centro'] },
    ];
    const actual = TARJETAS.find((t) => t.id === vista);

    return (
        <div style={S.pagina}>
            <div style={S.barra}>
                <button onClick={() => (vista === 'inicio' ? onExit?.() : ir('inicio'))} style={S.btnBarra}>← {vista === 'inicio' ? 'Volver' : (isMobile ? 'Atrás' : 'Pruebas oficiales')}</button>
                <div style={{ flex: 1, minWidth: 0, textAlign: 'center', fontWeight: 900, fontSize: isMobile ? '1rem' : '1.2rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {actual ? `${actual.emoji} ${actual.nombre}` : '📑 Pruebas oficiales'}
                </div>
                <button onClick={compartir} title="Compartir" style={{ ...S.btnBarra, background: COLOR, color: 'white', borderColor: COLOR }}>🔗{isMobile ? '' : ' Compartir'}</button>
            </div>

            <div style={{ maxWidth: vista === 'inicio' || vista === 'pdf' ? 1000 : 1240, margin: '0 auto', padding: '16px 0 40px' }}>
                {vista === 'inicio' && (
                    <div style={{ padding: '0 16px' }}>
                        <div style={{ textAlign: 'center', margin: '6px 0 18px' }}>
                            <div style={{ fontSize: isMobile ? '1.45rem' : '1.9rem', fontWeight: 900, color: '#0f172a' }}>Pruebas oficiales</div>
                            <div style={{ color: '#475569', fontWeight: 600, marginTop: 4 }}>Diagnóstico, PISA y PAU reales: para practicar en la web, proyectar, compartir con tus alumnos o imprimir.</div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14 }}>
                            {TARJETAS.map((t) => (
                                <button key={t.id} onClick={() => ir(t.id)} style={{ ...S.bloque, borderTop: `6px solid ${t.color}` }}>
                                    <span style={{ fontSize: '2.6rem', lineHeight: 1 }}>{t.emoji}</span>
                                    <span style={{ flex: 1, minWidth: 0 }}>
                                        <span style={{ display: 'block', fontWeight: 900, fontSize: '1.12rem', color: '#0f172a' }}>{t.nombre}</span>
                                        <span style={{ display: 'block', color: '#475569', fontSize: '0.87rem', marginTop: 4, lineHeight: 1.35 }}>{t.desc}</span>
                                        <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>{t.chips.map((c) => <span key={c} style={{ ...S.chip, background: `${t.color}18`, color: t.color }}>{c}</span>)}</span>
                                    </span>
                                    <span style={{ color: t.color, fontSize: '1.6rem', fontWeight: 900 }}>›</span>
                                </button>
                            ))}
                        </div>
                        <div style={{ marginTop: 18, padding: '12px 14px', borderRadius: 14, background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', fontSize: '0.88rem', color: '#334155', lineHeight: 1.5 }}>
                            <b>¿Cómo se usan?</b> Cada prueba va por partes (una situación con sus preguntas). Puedes <b>practicarlas</b> aquí con corrección y explicación paso a paso, <b>proyectarlas</b> en la pizarra, <b>compartir</b> una o varias partes con un enlace (los alumnos te envían el resultado con tu código de profesor) o <b>imprimirlas</b> en PDF.
                            <div style={{ marginTop: 6 }}>📥 Más pruebas liberadas (TIMSS, PIRLS, otros años…) en la <a href={URL_PRUEBAS_LIBERADAS} target="_blank" rel="noreferrer">web del CEFyCA</a>.</div>
                        </div>
                    </div>
                )}

                {vista === 'diagnostico' && (
                    <>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 12, flexWrap: 'wrap', padding: '0 16px' }}>
                            {[['mates', '🔢 Matemáticas'], ['lengua', '📖 Lengua']].map(([m, t]) => (
                                <button key={m} onClick={() => setMateria(m)} style={{ padding: '9px 18px', borderRadius: 999, border: `2px solid ${COLOR}`, cursor: 'pointer', fontWeight: 900, fontFamily: 'inherit', background: materia === m ? COLOR : 'white', color: materia === m ? 'white' : COLOR }}>{t}</button>
                            ))}
                        </div>
                        <Suspense fallback={<Cargando />}>
                            <PruebasDiagnostico key={materia} materia={materia} filtro={(p) => !esPisa(p)} clave="_oficiales" onPdf={abrirPdf} />
                        </Suspense>
                    </>
                )}

                {vista === 'pisa' && (
                    <Suspense fallback={<Cargando />}>
                        <PruebasDiagnostico materia="mates" filtro={esPisa} clave="_pisa" onPdf={abrirPdf} />
                    </Suspense>
                )}

                {vista === 'pdf' && (
                    <div style={{ padding: '0 16px' }}>
                        <Suspense fallback={<Cargando />}>
                            <PruebasOficialesPdf key={`${pdfDe.tipo}-${pdfDe.prueba}`} tipoInicial={pdfDe.tipo} pruebaInicial={pdfDe.prueba} />
                        </Suspense>
                    </div>
                )}
            </div>
            {aviso && <div style={S.toast}>{aviso}</div>}
        </div>
    );
}

const Cargando = () => <div style={{ textAlign: 'center', color: COLOR, fontWeight: 800, padding: 40 }}>Cargando…</div>;

const S = {
    pagina: { minHeight: '100vh', background: 'linear-gradient(180deg,#ecfdf5 0%,#eef2f7 260px)', fontFamily: "'Segoe UI', Tahoma, sans-serif", textAlign: 'left' },
    barra: { position: 'sticky', top: 0, zIndex: 20, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'rgba(255,255,255,0.96)', borderBottom: '1px solid #e2e8f0' },
    btnBarra: { padding: '8px 14px', borderRadius: 20, border: '2px solid #cbd5e1', background: 'white', color: '#1e293b', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem', flexShrink: 0 },
    bloque: { display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', background: 'white', border: 'none', borderRadius: 18, padding: '18px 16px', cursor: 'pointer', boxShadow: '0 4px 14px rgba(0,0,0,0.08)', fontFamily: 'inherit' },
    chip: { fontSize: '0.72rem', padding: '2px 8px', borderRadius: 8, fontWeight: 700 },
    toast: { position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: '#0f172a', color: 'white', padding: '10px 18px', borderRadius: 20, fontWeight: 800, zIndex: 10001 },
};
