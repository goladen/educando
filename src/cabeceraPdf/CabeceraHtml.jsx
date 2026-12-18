// Cabecera del centro en HTML (misma maqueta que dibujarCabeceraPdf): para las
// hojas que se pasan a PDF con html2canvas (fichas/FichasImprimibles.jsx) y para
// la vista previa del editor. Ver cabeceraPdf.js.
import { fechaTexto } from './cabeceraPdf';

const COLOR = '#2c3e50';

function Campo({ etiqueta, valor, flex = 1 }) {
    return (
        <div style={{ flex, display: 'flex', alignItems: 'flex-end', gap: 6, minWidth: 0 }}>
            <b style={{ color: '#3c3c3c', whiteSpace: 'nowrap' }}>{etiqueta}:</b>
            {valor
                ? <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{valor}</span>
                : <span style={{ flex: 1, borderBottom: '1.2px solid #777', height: '1em' }} />}
        </div>
    );
}

export default function CabeceraHtml({ cfg, escala = 1 }) {
    if (!cfg) return null;
    const c = cfg;
    const campos = c.campos || {};
    const conSello = c.modo !== 'banda' && c.logo;
    const textoCentro = c.modo !== 'banda' && (c.centro || c.linea2);
    const tipo = campos.tipo && c.tipoExamen;
    const alin = c.alinTipo || 'derecha';
    const fila2 = [campos.curso && ['Curso', c.curso, 0.42], campos.fecha && ['Fecha', fechaTexto(c.fecha), 0.58]].filter(Boolean);
    const fs = (n) => n * escala;
    return (
        <div style={{ fontFamily: "'Segoe UI', Tahoma, sans-serif", color: '#1e1e1e' }}>
            {c.modo === 'banda' && c.logo && (
                <div style={{ textAlign: 'center', marginBottom: fs(6) }}>
                    <img src={c.logo} alt="" style={{ maxWidth: '100%', maxHeight: fs(122), objectFit: 'contain' }} />
                </div>
            )}
            <div style={{ display: 'flex', border: `${fs(2)}px solid ${COLOR}`, minHeight: conSello ? fs(94) : 0 }}>
                {conSello && (
                    <div style={{ width: fs(108), flexShrink: 0, borderRight: `${fs(2)}px solid ${COLOR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: fs(6) }}>
                        <img src={c.logo} alt="" style={{ maxWidth: '100%', maxHeight: fs(80), objectFit: 'contain' }} />
                    </div>
                )}
                <div style={{ flex: 1, minWidth: 0, padding: `0 ${fs(10)}px ${fs(6)}px` }}>
                    {(textoCentro || tipo) && (
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: fs(alin === 'centro' ? 4 : 10), rowGap: fs(4), flexWrap: alin === 'centro' ? 'nowrap' : 'wrap-reverse', padding: `${fs(5)}px 0`, borderBottom: '1px solid #ccc', marginBottom: fs(2),
                            flexDirection: alin === 'centro' ? 'column' : alin === 'izquierda' ? 'row-reverse' : 'row',
                        }}>
                            {textoCentro && (
                                <div style={{ flex: alin === 'centro' ? 'none' : '1 0 auto', minWidth: 0, maxWidth: '100%', textAlign: alin === 'centro' ? 'center' : alin === 'izquierda' ? 'right' : 'left' }}>
                                    {c.centro && <div style={{ fontWeight: 800, fontSize: fs(15), color: COLOR, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.centro}</div>}
                                    {c.linea2 && <div style={{ fontSize: fs(12), color: '#555', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.linea2}</div>}
                                </div>
                            )}
                            {!textoCentro && alin !== 'centro' && <div style={{ flex: 1 }} />}
                            {tipo && <div style={{ background: '#f1f5f9', borderRadius: fs(5), padding: `${fs(3)}px ${fs(10)}px`, fontWeight: 900, fontSize: fs(15), color: COLOR, textTransform: 'uppercase', whiteSpace: 'normal', textAlign: 'center', maxWidth: '100%', flex: '0 1 auto', ...(alin === 'derecha' ? { marginLeft: 'auto' } : alin === 'izquierda' ? { marginRight: 'auto' } : {}) }}>{c.tipoExamen}</div>}
                        </div>
                    )}
                    <div style={{ fontSize: fs(13.5), display: 'flex', flexDirection: 'column', gap: fs(9), paddingTop: fs(7) }}>
                        {c.asignatura && <Campo etiqueta="Asignatura" valor={c.asignatura} />}
                        {campos.nombre && <Campo etiqueta="Nombre y apellidos" />}
                        {fila2.length > 0 && (
                            <div style={{ display: 'flex', gap: fs(16) }}>
                                {fila2.map(([e, v, f]) => <Campo key={e} etiqueta={e} valor={v} flex={f} />)}
                            </div>
                        )}
                    </div>
                </div>
                {campos.nota && (
                    <div style={{ width: fs(90), flexShrink: 0, borderLeft: `${fs(2)}px solid ${COLOR}`, textAlign: 'center', fontSize: fs(10.5), fontWeight: 800, color: '#5a5a5a', paddingTop: fs(5) }}>
                        CALIFICACIÓN
                    </div>
                )}
            </div>
        </div>
    );
}
