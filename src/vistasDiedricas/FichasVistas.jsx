// Generador de fichas PDF de vistas diédricas.
// Se abre desde Vistas Diédricas (menú y «Ficha con mi figura») y desde el Centro PDF.
import React, { useEffect, useMemo, useState } from 'react';
import { FIGURAS } from './figuras';
import { desdeLista, dibujoIso, figuraAleatoriaVisible, mejorVista } from './cubos';

const MORADO = '#7c3aed';
const TONOS_SVG = { arriba: '#ffffff', frente: '#d6dbe2', lado: '#a0aab8' };

// Miniatura en perspectiva (SVG)
export function MiniIso({ cubos, lado = 'izq', tam = 90 }) {
  // Desde la esquina en la que se ven todos los cubos que importan (igual que en el PDF)
  const caras = useMemo(() => dibujoIso(cubos, mejorVista(cubos, lado), lado).caras, [cubos, lado]);
  if (!caras.length) return <div style={{ width: tam, height: tam }} />;
  const pts = caras.flatMap(c => c.pts);
  const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
  const minY = Math.min(...pts.map(p => p[1])), maxY = Math.max(...pts.map(p => p[1]));
  const pad = 0.2;
  return (
    <svg width={tam} height={tam} viewBox={`${minX - pad} ${-maxY - pad} ${maxX - minX + 2 * pad} ${maxY - minY + 2 * pad}`} style={{ display: 'block' }}>
      {caras.map((c, i) => (
        <polygon key={i} points={c.pts.map(([x, y]) => `${x},${-y}`).join(' ')} fill={TONOS_SVG[c.tipo]} stroke="#0f172a" strokeWidth={0.04} strokeLinejoin="round" />
      ))}
    </svg>
  );
}

function Opcion({ activo, onClick, children, color = MORADO }) {
  return (
    <button onClick={onClick} style={{
      minHeight: 46, padding: '0 14px', borderRadius: 12, cursor: 'pointer', fontWeight: 800, fontSize: '0.95rem', fontFamily: 'inherit',
      border: `2px solid ${activo ? color : '#e2e8f0'}`, background: activo ? `${color}18` : '#fff', color: activo ? color : '#334155',
    }}>{children}</button>
  );
}

const Bloque = ({ titulo, children }) => (
  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div style={{ fontWeight: 900, color: '#1e1b4b' }}>{titulo}</div>
    {children}
  </div>
);

const fila = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' };

/**
 * props: onBack · miFigura (cubos opcionales del constructor) · textoVolver
 */
export default function FichasVistas({ onBack, miFigura = null, textoVolver = '← Volver' }) {
  const pikt = useMemo(() => FIGURAS.filter(f => f.cubes?.length).map(f => ({ id: `p${f.id}`, nombre: f.nombre, dif: Math.min(4, f.dif), cubos: desdeLista(f.cubes) })), []);
  const [origen, setOrigen] = useState(miFigura ? 'mia' : 'azar');
  const [tipo, setTipo] = useState('vistas');
  const [lado, setLado] = useState('izq');
  const [color, setColor] = useState(false);
  const [soluciones, setSoluciones] = useState(true);
  const [titulo, setTitulo] = useState('Vistas diédricas');
  const [num, setNum] = useState(4);
  const [dif, setDif] = useState(2);
  const [semilla, setSemilla] = useState(0);
  const [elegidas, setElegidas] = useState(() => new Set(pikt.slice(0, 4).map(f => f.id)));
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);

  // semilla solo sirve para pedir figuras nuevas con «🎲 Otras figuras»
  const azar = useMemo(() => Array.from({ length: num }, (_, i) => ({ id: `a${semilla}-${i}`, nombre: `Figura ${i + 1}`, dif, cubos: figuraAleatoriaVisible(dif) })), [num, dif, semilla]);

  const figuras = useMemo(() => {
    if (origen === 'mia' && miFigura) return [{ id: 'mia', nombre: 'Mi figura', dif: 2, cubos: miFigura }];
    if (origen === 'pikt') return pikt.filter(f => elegidas.has(f.id));
    return azar;
  }, [origen, miFigura, pikt, elegidas, azar]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const crear = async (salida) => {
    if (!figuras.length) return;
    setGenerando(true); setError('');
    try {
      const { generarFichaVistas } = await import('./fichaVistas');
      const url = await generarFichaVistas({ figuras, tipo, lado, color, conSoluciones: soluciones, titulo: titulo.trim() || 'Vistas diédricas', salida });
      if (salida === 'url' && url) setPreview(url);
    } catch (e) { setError('No se ha podido crear el PDF: ' + e.message); }
    setGenerando(false);
  };

  const alternar = (id) => setElegidas(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#f8fafc', overflowY: 'auto', fontFamily: 'system-ui,sans-serif' }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 2, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#fff', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
        <button onClick={onBack} style={{ minHeight: 44, padding: '0 14px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit' }}>{textoVolver}</button>
        <span style={{ fontWeight: 900, color: '#1e1b4b', fontSize: '1.1rem' }}>🖨️ Fichas de vistas diédricas</span>
      </div>

      <div style={{ maxWidth: 980, margin: '0 auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Bloque titulo="1 · ¿Qué tienen que hacer?">
          <div style={fila}>
            <Opcion activo={tipo === 'vistas'} onClick={() => setTipo('vistas')}>✏️ Dibujar las vistas</Opcion>
            <Opcion activo={tipo === 'perspectiva'} onClick={() => setTipo('perspectiva')}>🧊 Dibujar la figura en perspectiva</Opcion>
            <Opcion activo={tipo === 'mezcla'} onClick={() => setTipo('mezcla')}>🔀 Mezcla de las dos</Opcion>
          </div>
          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
            {tipo === 'vistas' && 'Cada ejercicio trae la figura en perspectiva y cuadrículas vacías para el alzado, la planta y el perfil.'}
            {tipo === 'perspectiva' && 'Cada ejercicio trae las tres vistas y papel de puntos isométrico para dibujar la figura.'}
            {tipo === 'mezcla' && 'Se alternan los dos tipos de ejercicio.'}
          </div>
        </Bloque>

        <Bloque titulo="2 · Figuras">
          <div style={fila}>
            <Opcion activo={origen === 'azar'} onClick={() => setOrigen('azar')}>🎲 Nuevas al azar</Opcion>
            <Opcion activo={origen === 'pikt'} onClick={() => setOrigen('pikt')}>📚 Figuras de PiKT</Opcion>
            {miFigura && <Opcion activo={origen === 'mia'} onClick={() => setOrigen('mia')}>🧊 Mi figura</Opcion>}
          </div>
          {origen === 'azar' && (
            <div style={{ ...fila, gap: 14 }}>
              <div style={fila}><b style={{ color: '#475569' }}>Ejercicios:</b>{[2, 4, 6, 8].map(n => <Opcion key={n} activo={num === n} onClick={() => setNum(n)}>{n}</Opcion>)}</div>
              <div style={fila}><b style={{ color: '#475569' }}>Nivel:</b>{[1, 2, 3, 4].map(n => <Opcion key={n} activo={dif === n} onClick={() => setDif(n)} color="#d97706">{'⭐'.repeat(n)}</Opcion>)}</div>
              <Opcion onClick={() => setSemilla(s => s + 1)} color="#0891b2">🎲 Otras figuras</Opcion>
            </div>
          )}
          {origen === 'pikt' && (
            <>
              <div style={fila}>
                <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Toca las figuras que quieras ({elegidas.size} elegidas).</span>
                <Opcion onClick={() => setElegidas(new Set(pikt.map(f => f.id)))}>Todas</Opcion>
                <Opcion onClick={() => setElegidas(new Set())}>Ninguna</Opcion>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))', gap: 8 }}>
                {pikt.map(f => (
                  <button key={f.id} onClick={() => alternar(f.id)} style={{
                    border: `3px solid ${elegidas.has(f.id) ? MORADO : '#e2e8f0'}`, background: elegidas.has(f.id) ? '#f5f3ff' : '#fff',
                    borderRadius: 12, padding: 6, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontFamily: 'inherit',
                  }}>
                    <MiniIso cubos={f.cubos} lado={lado} tam={80} />
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1e293b' }}>{f.nombre}</span>
                    <span style={{ fontSize: '0.7rem' }}>{'⭐'.repeat(f.dif)}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {origen !== 'pikt' && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {figuras.map((f, i) => (
                <div key={f.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 6, textAlign: 'center' }}>
                  <MiniIso cubos={f.cubos} lado={lado} tam={90} />
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>{i + 1}. {f.nombre}</div>
                </div>
              ))}
            </div>
          )}
        </Bloque>

        <Bloque titulo="3 · Opciones">
          <div style={fila}>
            <Opcion activo={lado === 'izq'} onClick={() => setLado('izq')}>Perfil izquierdo</Opcion>
            <Opcion activo={lado === 'der'} onClick={() => setLado('der')}>Perfil derecho</Opcion>
            <Opcion activo={!color} onClick={() => setColor(false)} color="#475569">🖤 Poca tinta</Opcion>
            <Opcion activo={color} onClick={() => setColor(true)} color="#2563eb">🎨 En color</Opcion>
            <Opcion activo={soluciones} onClick={() => setSoluciones(s => !s)} color="#16a34a">{soluciones ? '✅ Con soluciones' : '⬜ Sin soluciones'}</Opcion>
          </div>
          <label style={{ ...fila, color: '#475569', fontWeight: 700 }}>
            Título:
            <input value={titulo} onChange={e => setTitulo(e.target.value)} maxLength={60}
              style={{ flex: '1 1 220px', minHeight: 42, borderRadius: 10, border: '1px solid #cbd5e1', padding: '0 10px', fontSize: '1rem', fontFamily: 'inherit' }} />
          </label>
          <div style={{ color: '#64748b', fontSize: '0.82rem' }}>Sistema europeo: la planta va debajo del alzado y el perfil izquierdo a la derecha del alzado (el derecho, a la izquierda).</div>
        </Bloque>

        <div style={{ ...fila, justifyContent: 'center' }}>
          <button disabled={generando || !figuras.length} onClick={() => crear('url')} style={{ minHeight: 52, padding: '0 20px', borderRadius: 14, border: `2px solid ${MORADO}`, background: '#fff', color: MORADO, fontWeight: 900, fontSize: '1.05rem', cursor: 'pointer', fontFamily: 'inherit' }}>👁 Vista previa</button>
          <button disabled={generando || !figuras.length} onClick={() => crear('descargar')} style={{ minHeight: 52, padding: '0 24px', borderRadius: 14, border: 'none', background: MORADO, color: '#fff', fontWeight: 900, fontSize: '1.05rem', cursor: 'pointer', fontFamily: 'inherit', opacity: generando || !figuras.length ? 0.6 : 1 }}>
            {generando ? 'Creando…' : `⬇ Descargar PDF (${figuras.length} ejercicio${figuras.length === 1 ? '' : 's'})`}
          </button>
        </div>
        {!figuras.length && <div style={{ textAlign: 'center', color: '#b45309' }}>Elige al menos una figura.</div>}
        {error && <div style={{ textAlign: 'center', color: '#b91c1c' }}>{error}</div>}
        {preview && (
          <div>
            <div style={{ ...fila, marginBottom: 6 }}>
              <b style={{ color: '#1e1b4b' }}>Vista previa</b>
              <a href={preview} target="_blank" rel="noreferrer" style={{ color: MORADO, fontWeight: 700 }}>Abrir aparte ↗</a>
              <button onClick={() => setPreview(null)} style={{ marginLeft: 'auto', border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', fontWeight: 700 }}>✕ Cerrar</button>
            </div>
            <iframe title="Vista previa" src={preview} style={{ width: '100%', height: '80vh', border: '1px solid #e2e8f0', borderRadius: 12, background: '#fff' }} />
          </div>
        )}
      </div>
    </div>
  );
}
