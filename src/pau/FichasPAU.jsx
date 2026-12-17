// Generador PDF de la PAU abierto desde «Fichas de ejercicios» del Centro PDF
// (BotonFichas app="pau", "paufq", "pauidiomas", "paulengua", "paubio"): mismo
// PdfPAU que la vista ?vista=pdf de cada herramienta PAU.
import PdfPAU from './PdfPAU.jsx';
import { GRUPOS_PAU, asignaturasDe } from './categorias.js';

export default function FichasPAU({ onSalir, grupo = 'mates' }) {
    const G = GRUPOS_PAU[grupo] || GRUPOS_PAU.mates;
    const color = asignaturasDe(grupo)[0]?.color || '#4f46e5';
    return (
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                <button onClick={onSalir} style={{ padding: '7px 14px', borderRadius: 18, border: `2px solid ${color}`, background: 'white', color, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>← Volver</button>
                <h2 style={{ margin: 0, color, fontSize: '1.3rem' }}>🎓 {G.titulo} en PDF</h2>
                <a href={G.ruta} style={{ marginLeft: 'auto', color, fontWeight: 700, fontSize: '0.9rem' }}>Practicar en la web ›</a>
            </div>
            <PdfPAU grupo={grupo} />
        </div>
    );
}
