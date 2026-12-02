// ─────────────────────────────────────────────────────────────────────────────
//  Fichas · Trigonometría (mismos generadores que la app: src/trigonometria/)
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { TIPOS } from '../../trigonometria/motor.js';
import VisualTrigo from '../../trigonometria/Dibujos.jsx';

const Visual = ({ ap }) => <VisualTrigo v={ap.v} ancho={230} alto={165} />;
// Sin la guía (solo la usa la app): así las fichas guardadas ocupan menos
const limpio = (a) => { if (!a) return null; const { guia: _g, cat: _c, largoJuego: _l, ...r } = a; return r; };

export const TRIGONOMETRIA = {
    id: 'trigonometria', nombre: 'Trigonometría', emoji: '📐', color: '#0284c7', etapas: ['eso', 'bach'],
    desc: 'Triángulos rectángulos y no rectángulos (razones, Pitágoras, altura, seno y coseno), problemas reales, ángulos y cuadrantes, identidades, ecuaciones y funciones trigonométricas',
    Visual,
    tipos: Object.fromEntries(TIPOS.map((t) => [t.id, {
        label: t.label, titulo: t.titulo, cols: t.cols, alto: t.alto, max: t.max || 12, niveles: t.niveles,
        categorias: t.cats || null, gen: (nv, cat) => limpio(t.gen(nv, cat || undefined)),
    }])),
};
