import React from 'react';

// Sello «NEW» oblicuo y parpadeante en las tarjetas de herramientas recientes.
// Para marcar una nueva: añadir su id con la fecha de alta. Deja de salir sola a los DIAS días.
export const NUEVOS = {
    DIBUJO_TECNICO: '2026-12-16',
    PLASTICA: '2026-12-16',
    PAU: '2026-12-16',
    DERIVADAS: '2026-12-15',
    PIKT_MATCH: '2026-12-14',
    EXPLORACION_ESPACIAL: '2026-12-12',
    ESQUI: '2026-12-11',
    VISOR_3D: '2026-12-04', // ahora «Visor 3D y Mi cole» (portada conjunta /aula3d)
    TEMAS: '2026-12-02', // botón «🎯 Por temas» de la portada
    PRUEBAS_OFICIALES: '2026-12-18',
    TRIGONOMETRIA: '2026-12-02',
    BINGO: '2026-11-30',
    PHISHING: '2026-11-26',
    MENSEKI: '2026-11-26',
    ARCO: '2026-11-26',
    RETO_SEMANA: '2026-11-24',
    CORRECTOR: '2026-11-23',
    CONDUCCION: '2026-11-20',
    AVIONES: '2026-11-20',
    DINAMICAS_AULA: '2026-11-16',
    CENTRO_PDF: '2026-11-16',
};
const DIAS = 45;

export const esNuevo = (id) => {
    const f = NUEVOS[id];
    if (!f) return false;
    const t = Date.parse(f);
    return Number.isFinite(t) && Date.now() - t < DIAS * 86400000;
};

const CSS = `@keyframes piktNewParpadeo{0%,100%{opacity:1;filter:brightness(1.15)}50%{opacity:.35;filter:brightness(1)}}
.pikt-new{position:absolute;top:-11px;left:50%;transform:translateX(-50%) rotate(-10deg);z-index:3;pointer-events:none;
background:linear-gradient(135deg,#ff1744,#ff9100);color:#fff;font:900 .72rem/1 'Segoe UI',Arial,sans-serif;letter-spacing:.08em;
padding:4px 10px;border-radius:6px;border:2px solid #fff;box-shadow:0 2px 8px rgba(255,23,68,.55);animation:piktNewParpadeo 1.1s ease-in-out infinite;white-space:nowrap}
@media (prefers-reduced-motion:reduce){.pikt-new{animation:none}}`;

export default function NuevoBadge({ id, style }) {
    if (!esNuevo(id)) return null;
    return <><style>{CSS}</style><span className="pikt-new" style={style} aria-label="Nuevo">NEW</span></>;
}
