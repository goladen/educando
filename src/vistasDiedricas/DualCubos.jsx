// Vistas Diédricas en pantalla dual (monitores interactivos): dos alumnos a la vez,
// cada uno con su modo y su figura. Usa PantallaDual (toques simultáneos por mitad).
import React, { useState } from 'react';
import PantallaDual from '../components/PantallaDual';
import ModosCubos from './ModosCubos';

const COLORES = ['#a855f7', '#22c55e'];

function MitadCubos({ i, figuras, salir, pantallaCompleta }) {
  const [modo, setModo] = useState('vistas');
  const color = COLORES[i];
  const btn = (activo) => ({
    minHeight: 44, padding: '0 12px', borderRadius: 10, cursor: 'pointer', fontWeight: 800, fontSize: '0.92rem', fontFamily: 'inherit',
    border: `2px solid ${activo ? color : 'rgba(255,255,255,0.12)'}`, background: activo ? `${color}33` : 'rgba(255,255,255,0.06)', color: '#e2e8f0',
    touchAction: 'manipulation',
  });
  return (
    <div style={{ minHeight: '100%', background: '#0f172a' }}>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', padding: '8px 10px', background: '#020617', borderBottom: `3px solid ${color}` }}>
        <span style={{ color, fontWeight: 900, marginRight: 4 }}>{i === 0 ? '◧ Alumno 1' : '◨ Alumno 2'}</span>
        <button style={btn(modo === 'vistas')} onClick={() => setModo('vistas')}>📏 Dibujar vistas</button>
        <button style={btn(modo === 'construir')} onClick={() => setModo('construir')}>🧊 Construir</button>
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          <button style={btn(false)} onClick={pantallaCompleta} title="Pantalla completa">⛶</button>
          <button style={btn(false)} onClick={salir}>⇤ 1 pantalla</button>
        </span>
      </div>
      {/* key: al cambiar de modo empieza de cero en esa mitad */}
      <ModosCubos key={modo} modo={modo} figuras={figuras} enDual indiceInicial={i} />
    </div>
  );
}

export default function DualCubos({ figuras, onSalir }) {
  return (
    <PantallaDual colores={COLORES} onSalir={onSalir} render={(lado, { salir, pantallaCompleta }) => (
      <MitadCubos i={lado === 'Izquierda' ? 0 : 1} figuras={figuras} salir={salir} pantallaCompleta={pantallaCompleta} />
    )} />
  );
}
