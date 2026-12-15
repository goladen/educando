// Estilos de «El juego de nuestras vidas»: tonos cálidos de álbum de fotos.
const marron = '#5b3a1e';
const acento = '#d9622b';

export const E = {
    pagina: { minHeight: '100vh', background: 'linear-gradient(180deg, #fbefe1 0%, #f6e3cf 100%)', padding: '20px 12px 60px', fontFamily: "'Nunito', 'Segoe UI', system-ui, sans-serif", color: '#3b2a1c', boxSizing: 'border-box' },
    caja: { maxWidth: 720, margin: '0 auto 16px', background: '#fff', borderRadius: 18, padding: '20px 22px', boxShadow: '0 4px 18px rgba(91,58,30,.10)', boxSizing: 'border-box' },
    etiqueta: { display: 'inline-block', fontSize: 13, fontWeight: 700, color: acento, background: '#fdeadd', borderRadius: 999, padding: '4px 12px' },
    h1: { fontSize: 28, margin: '10px 0 8px', color: marron },
    h2: { fontSize: 20, margin: '0 0 8px', color: marron },
    label: { display: 'block', fontWeight: 700, fontSize: 14, margin: '10px 0 6px', color: '#4a3424' },
    nota: { fontSize: 13.5, color: '#7a6250', lineHeight: 1.45, margin: '4px 0 0' },
    input: { width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2cdb7', fontSize: 15, boxSizing: 'border-box', background: '#fff', color: '#3b2a1c', fontFamily: 'inherit' },
    boton: { background: acento, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 26px', fontSize: 17, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' },
    botonSec: { background: '#fff', color: marron, border: `2px solid ${acento}`, borderRadius: 12, padding: '8px 16px', fontSize: 14.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
    botonPeligro: { background: '#fff', color: '#b91c1c', border: '2px solid #fca5a5', borderRadius: 12, padding: '8px 16px', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' },
    enlace: { background: 'none', border: 'none', color: '#b45309', textDecoration: 'underline', cursor: 'pointer', fontSize: 13.5, padding: 0, fontFamily: 'inherit' },
    chip: { display: 'inline-flex', alignItems: 'center', gap: 4, background: '#fdeadd', color: marron, borderRadius: 999, padding: '4px 6px 4px 12px', fontSize: 14, fontWeight: 600 },
    chipX: { background: 'none', border: 'none', fontSize: 17, cursor: 'pointer', color: '#a0522d', lineHeight: 1, padding: '0 4px' },
    sugerencia: { background: '#fff7ef', border: '1.5px dashed #e2b48f', borderRadius: 999, padding: '4px 12px', fontSize: 13.5, cursor: 'pointer', color: marron, fontFamily: 'inherit' },
    opcion: { background: '#fff', border: '1.5px solid #e2cdb7', borderRadius: 999, padding: '6px 13px', fontSize: 14, cursor: 'pointer', color: '#4a3424', fontFamily: 'inherit' },
    opcionSel: { background: acento, border: `1.5px solid ${acento}`, borderRadius: 999, padding: '6px 13px', fontSize: 14, cursor: 'pointer', color: '#fff', fontWeight: 700, fontFamily: 'inherit' },
};
