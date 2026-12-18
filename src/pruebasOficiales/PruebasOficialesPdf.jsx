// 🖨️ PDF de las pruebas oficiales: diagnóstico (Aragón), PISA y PAU/EvAU.
// Lo usan la herramienta «Pruebas oficiales» (/pruebas?ver=pdf) y el Centro PDF (bloque OFICIALES).
import { lazy, Suspense, useState } from 'react';

const PdfDiagnostico = lazy(() => import('../diagnostico/PdfDiagnostico'));
const PdfPAU = lazy(() => import('../pau/PdfPAU'));

export const TIPOS_PDF = [
    { id: 'diagnostico', emoji: '📋', nombre: 'Evaluación de diagnóstico', corto: 'Diagnóstico', color: '#0f766e', desc: '4.º Primaria y 2.º ESO · Matemáticas y Lengua' },
    { id: 'pisa', emoji: '🌍', nombre: 'PISA 4.º ESO', corto: 'PISA', color: '#0284c7', desc: 'Ítems liberados de Matemáticas' },
    { id: 'pau', emoji: '🎓', nombre: 'PAU / EvAU (Aragón)', corto: 'PAU / EvAU', color: '#4f46e5', desc: 'Exámenes completos o por tipo de ejercicio' },
];

export default function PruebasOficialesPdf({ tipoInicial = 'diagnostico', pruebaInicial = null }) {
    const [tipo, setTipo] = useState(TIPOS_PDF.some((t) => t.id === tipoInicial) ? tipoInicial : 'diagnostico');
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 8 }}>
                {TIPOS_PDF.map((t) => {
                    const on = t.id === tipo;
                    return (
                        <button key={t.id} onClick={() => setTipo(t.id)} style={{ display: 'flex', gap: 10, alignItems: 'center', textAlign: 'left', padding: '10px 12px', borderRadius: 14, cursor: 'pointer', fontFamily: 'inherit',
                            border: `2.5px solid ${t.color}`, background: on ? t.color : 'white', color: on ? 'white' : '#0f172a', boxShadow: on ? '0 4px 12px rgba(0,0,0,0.15)' : 'none' }}>
                            <span style={{ fontSize: '1.7rem' }}>{t.emoji}</span>
                            <span><b style={{ display: 'block' }}>{t.nombre}</b><span style={{ fontSize: '0.8rem', opacity: 0.85 }}>{t.desc}</span></span>
                        </button>
                    );
                })}
            </div>
            <Suspense fallback={<div style={{ textAlign: 'center', fontWeight: 800, color: '#0f766e', padding: 30 }}>Cargando…</div>}>
                {tipo === 'pau'
                    ? <PdfPAU grupo="todas" />
                    : <PdfDiagnostico key={tipo} tipo={tipo} pruebaInicial={pruebaInicial} />}
            </Suspense>
        </div>
    );
}
