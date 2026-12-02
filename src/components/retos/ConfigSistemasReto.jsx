import React, { useState } from 'react';
import { FAMILIAS, METODO_LABEL, TIPOS_SIS, tipoSis } from '../../sistemas/motorSistemas.js';
import { DEFAULT_RETO_SIS, DIFICULTADES, MODOS_CON_DIFICULTAD, OPCIONES_DE, TIPOS_MEZCLA, resumenSistemas } from '../../sistemas/configSistemas.js';
import { Chip, Seccion, NumeroPreguntas, MarcoConfig } from './ConfigChips';

const MORADO = '#6c5ce7';

// Reto de Sistemas de ecuaciones: tipo (o mezcla), categoría, método, dificultad y nº de ejercicios
export default function ConfigSistemasReto({ config, onAceptar, onClose }) {
    const [cfg, setCfg] = useState({ ...DEFAULT_RETO_SIS, ...(config || {}) });
    const set = (k, v) => setCfg(c => ({ ...c, [k]: v }));
    const metodos = tipoSis(cfg.modo).metodos;
    const metodo = metodos?.includes(cfg.subMode) ? cfg.subMode : metodos?.[0];
    const mezcla = cfg.modo === 'mezcla';
    const listo = !mezcla || cfg.mezcla.length > 0;
    const aceptar = () => { if (!listo) return; const c = { ...cfg, ...(metodo && !mezcla ? { subMode: metodo } : {}) }; onAceptar(c, resumenSistemas(c)); };

    return (
        <MarcoConfig titulo="🚀 Sistemas de ecuaciones — configuración del reto" color={MORADO} textoAceptar={listo ? undefined : 'Elige algún tipo'}
            onClose={onClose} onAceptar={aceptar}>
            {FAMILIAS.map(f => (
                <Seccion key={f.id} label={f.label}>
                    {TIPOS_SIS.filter(t => t.fam === f.id).map(t => <Chip key={t.id} active={cfg.modo === t.id} onClick={() => setCfg(c => ({ ...c, modo: t.id, opc: 'todos' }))} color={f.color}>{t.label}</Chip>)}
                </Seccion>
            ))}
            <Seccion label="O una mezcla">
                <Chip active={mezcla} onClick={() => set('modo', 'mezcla')} color={MORADO}>🎛️ Mezclar varios tipos</Chip>
            </Seccion>
            {mezcla && (
                <Seccion label="Tipos de la mezcla">
                    {TIPOS_MEZCLA.map(t => <Chip key={t.id} active={cfg.mezcla.includes(t.id)} color="#00806a" onClick={() => set('mezcla', cfg.mezcla.includes(t.id) ? cfg.mezcla.filter(m => m !== t.id) : [...cfg.mezcla, t.id])}>{t.corto}</Chip>)}
                </Seccion>
            )}
            {OPCIONES_DE[cfg.modo] && (
                <Seccion label="Clase de ejercicio">
                    {OPCIONES_DE[cfg.modo].map(o => <Chip key={o.id} active={cfg.opc === o.id} onClick={() => set('opc', o.id)} color="#00806a">{o.label}</Chip>)}
                </Seccion>
            )}
            {!mezcla && metodos && (
                <Seccion label="Método (en la resolución paso a paso)">
                    {metodos.map(m => <Chip key={m} active={metodo === m} onClick={() => set('subMode', m)} color={MORADO}>{METODO_LABEL[m]}</Chip>)}
                </Seccion>
            )}
            {MODOS_CON_DIFICULTAD.includes(cfg.modo) && (
                <Seccion label="Dificultad">
                    {DIFICULTADES.map(d => <Chip key={d.id} active={cfg.dificultad === d.id} onClick={() => set('dificultad', d.id)} color={d.color}>{d.label}</Chip>)}
                </Seccion>
            )}
            <Seccion label="Número de ejercicios">
                <NumeroPreguntas valor={cfg.n} onChange={v => set('n', v)} opciones={[3, 5, 8, 10]} color={MORADO} />
            </Seccion>
            <div style={{ fontSize: '0.78rem', color: '#95a5a6', textAlign: 'center' }}>
                Cuenta cada ejercicio terminado (resuelto o con la solución revelada); la puntuación son los aciertos.
            </div>
        </MarcoConfig>
    );
}
