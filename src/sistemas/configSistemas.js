// Configuración de partidas y retos de Sistemas de ecuaciones (sin React)
import { TIPOS_SIS, METODO_LABEL, CATS_PROBLEMAS, ESTILOS_PICTO } from './motorSistemas.js';

export const DIFICULTADES = [
    { id: 'facil', label: '🟢 Fácil', color: '#1e9e57' },
    { id: 'medio', label: '🟡 Medio', color: '#c77700' },
    { id: 'dificil', label: '🔴 Difícil', color: '#d63031' },
];
export const MODOS = TIPOS_SIS.map(({ id, label }) => ({ id, label }));
export const MODOS_CON_DIFICULTAD = [...TIPOS_SIS.filter((t) => t.gen).map((t) => t.id), 'mezcla'];
export const MODOS_CON_METODO = TIPOS_SIS.filter((t) => t.metodos).map((t) => t.id);
export const DEFAULT_RETO_SIS = { modo: '2x2', subMode: 'reduccion', dificultad: 'facil', n: 5, opc: 'todos', mezcla: [] };
// Selector extra de algunos tipos: categoría del problema o estilo de los dibujos
export const OPCIONES_DE = { problemas: CATS_PROBLEMAS, visual: ESTILOS_PICTO };
export const TIPOS_MEZCLA = TIPOS_SIS.filter((t) => t.gen);

export const PRESETS = [
    { id: 'p2', icon: '🌱', label: '2.º ESO', desc: 'Dibujos, 2×2, paréntesis y problemas', dif: 'facil', mezcla: ['visual', '2x2', '2x2p', 'problemas'], color: '#1e9e57' },
    { id: 'p3', icon: '🌿', label: '3.º ESO', desc: 'Paréntesis, denominadores, clasificar y problemas', dif: 'medio', mezcla: ['2x2', '2x2p', '2x2c', '2x2pd', 'clasif', 'problemas'], color: '#0984e3' },
    { id: 'p4', icon: '🌳', label: '4.º ESO', desc: 'No lineales, con raíces y x en el denominador', dif: 'medio', mezcla: ['2x2pd', 'nlPot', 'nlRad', 'nlFrac', 'problemas'], color: '#d63384' },
    { id: 'pb1', icon: '🎓', label: '1.º Bach', desc: '3×3, no lineales, exponenciales y logaritmos', dif: 'dificil', mezcla: ['3x3', 'nlPot', 'nlRad', 'nlFrac', 'nlExp', 'nlLog'], color: '#6c5ce7' },
    { id: 'pb2', icon: '🏛️', label: '2.º Bach', desc: 'Gauss, Cramer, clasificar y parámetros', dif: 'dificil', mezcla: ['3x3', 'clasif', 'param'], color: '#2d3436' },
    { id: 'pp', icon: '📖', label: 'Solo problemas', desc: 'Cifras, áreas, física, mezclas…', dif: 'medio', mezcla: ['problemas'], color: '#00997a' },
];

// Etiquetas para el informe del profesor
export const TIPO_LABEL = Object.fromEntries(TIPOS_SIS.map((t) => [t.id, t.corto]));
export const DIF_LABEL = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' };

export const resumenSistemas = (c) => {
    const cfg = { ...DEFAULT_RETO_SIS, ...(c || {}) };
    const t = TIPOS_SIS.find((x) => x.id === cfg.modo);
    return [
        cfg.modo === 'mezcla' ? `🎛️ Mezcla: ${cfg.mezcla.map((m) => TIPO_LABEL[m]).join(', ')}` : t?.label,
        OPCIONES_DE[cfg.modo] && cfg.opc !== 'todos' && OPCIONES_DE[cfg.modo].find((o) => o.id === cfg.opc)?.label,
        t?.metodos && METODO_LABEL[t.metodos.includes(cfg.subMode) ? cfg.subMode : t.metodos[0]],
        MODOS_CON_DIFICULTAD.includes(cfg.modo) && DIFICULTADES.find((d) => d.id === cfg.dificultad)?.label,
        `🔢 ${cfg.n} ejercicios`,
    ].filter(Boolean);
};
