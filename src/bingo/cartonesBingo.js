// Cartones de bingo para imprimir: HTML A4 en un iframe oculto → print()
// (en el diálogo se puede elegir «Guardar como PDF»). Cada cartón lleva la
// SERIE y su número para poder comprobarlo luego en el cantor.

import { generarCarton } from './bingoMotor.js';
import { generarCartonVocab, palabra, vocab } from './vocabularioBingo.js';

export const COLORES_CARTON = [
    { id: 'rojo', nombre: 'Rojo', c: '#e11d48', claro: '#ffe4e6' },
    { id: 'azul', nombre: 'Azul', c: '#2563eb', claro: '#dbeafe' },
    { id: 'verde', nombre: 'Verde', c: '#16a34a', claro: '#dcfce7' },
    { id: 'morado', nombre: 'Morado', c: '#9333ea', claro: '#f3e8ff' },
    { id: 'naranja', nombre: 'Naranja', c: '#ea580c', claro: '#ffedd5' },
    { id: 'gris', nombre: 'Blanco y negro', c: '#111827', claro: '#f3f4f6' },
];

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

function htmlCarton(serie, num, { titulo, color, nombre }) {
    const m = generarCarton(serie, num);
    const filas = m.map(f => `<tr>${f.map(v => v == null ? '<td class="v"></td>' : `<td>${v}</td>`).join('')}</tr>`).join('');
    return `<div class="carton">
  <div class="cab"><span class="tit">${esc(titulo)}</span><span class="cod">Serie <b>${esc(serie)}</b> · Nº <b>${String(num).padStart(3, '0')}</b></span></div>
  <table>${filas}</table>
  ${nombre ? '<div class="nom">Nombre: <span></span></div>' : ''}
</div>`;
}

export function htmlCartones({ serie, desde = 1, cantidad = 6, porPagina = 3, titulo = 'BINGO', colorId = 'rojo', nombre = true }) {
    const col = COLORES_CARTON.find(x => x.id === colorId) || COLORES_CARTON[0];
    const cartones = [];
    for (let i = 0; i < cantidad; i++) cartones.push(htmlCarton(serie, desde + i, { titulo, color: col, nombre }));
    const paginas = [];
    for (let i = 0; i < cartones.length; i += porPagina) paginas.push(cartones.slice(i, i + porPagina));
    const peq = porPagina === 6;
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Cartones de bingo · Serie ${esc(serie)}</title>
<style>
@page { size: A4 portrait; margin: 10mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: 'Arial Rounded MT Bold', 'Segoe UI', Arial, sans-serif; color: #111; }
.pag { height: 277mm; display: grid; ${peq ? 'grid-template-columns: 1fr 1fr; grid-template-rows: repeat(3, 1fr); gap: 5mm;' : 'grid-template-rows: repeat(3, 1fr); gap: 7mm;'} align-content: start; page-break-after: always; }
.pag:last-child { page-break-after: auto; }
.carton { border: ${peq ? '2.2px' : '3px'} solid ${col.c}; border-radius: 4mm; padding: ${peq ? '2.5mm' : '4mm'}; background: ${col.claro}; display: flex; flex-direction: column; gap: ${peq ? '1.5mm' : '2.5mm'}; height: ${peq ? '86mm' : '84mm'}; }
.cab { display: flex; justify-content: space-between; align-items: center; background: ${col.c}; color: #fff; border-radius: 2.5mm; padding: ${peq ? '1mm 2.5mm' : '1.8mm 4mm'}; }
.tit { font-weight: 900; letter-spacing: .08em; font-size: ${peq ? '11pt' : '17pt'}; }
.cod { font-size: ${peq ? '7pt' : '10pt'}; }
table { width: 100%; border-collapse: separate; border-spacing: ${peq ? '1mm' : '1.5mm'}; flex: 1; table-layout: fixed; }
td { background: #fff; border: 1.5px solid ${col.c}; border-radius: 1.8mm; text-align: center; vertical-align: middle; font-weight: 900; font-size: ${peq ? '14pt' : '24pt'}; }
td.v { background: repeating-linear-gradient(45deg, ${col.claro}, ${col.claro} 2mm, #fff 2mm, #fff 4mm); }
.nom { font-size: ${peq ? '8pt' : '11pt'}; display: flex; gap: 2mm; align-items: flex-end; }
.nom span { flex: 1; border-bottom: 1px solid #555; height: 1em; }
</style></head><body>
${paginas.map(p => `<div class="pag">${p.join('')}</div>`).join('\n')}
</body></html>`;
}

/** Cartones de vocabulario (3 × 4, grandes): 1 o 2 por folio. contenido: PALABRA | IMAGEN | AMBAS */
export function htmlCartonesVocab({ serie, idioma = 'en', contenido = 'PALABRA', desde = 1, cantidad = 6, porPagina = 2, titulo = 'BINGO', colorId = 'rojo', nombre = true }) {
    const col = COLORES_CARTON.find(x => x.id === colorId) || COLORES_CARTON[0];
    const uno = porPagina === 1;
    const celda = (n) => {
        const txt = palabra(n, idioma);
        const largo = Math.max(...txt.split(' ').map(p => p.length));   // la palabra más larga tiene que caber
        const tam = Math.min(uno ? 32 : 25, Math.floor(105 / (largo * 0.6)));
        const img = contenido !== 'PALABRA' ? `<div class="img">${vocab(n).emoji}</div>` : '';
        const pal = contenido !== 'IMAGEN' ? `<div class="pal" style="font-size:${contenido === 'AMBAS' ? Math.min(tam, 20) : tam}pt">${esc(txt)}</div>` : '';
        return `<div class="cel">${img}${pal}</div>`;
    };
    const cartones = Array.from({ length: cantidad }, (_, i) => {
        const num = desde + i;
        const m = generarCartonVocab(serie, num);
        return `<div class="carton"><div class="cab"><span class="tit">${esc(titulo)}</span><span>Serie <b>${esc(serie)}</b> · Nº <b>${String(num).padStart(3, '0')}</b></span></div>
<div class="rej">${m.flat().map(celda).join('')}</div>${nombre ? '<div class="nom">Nombre: <span></span></div>' : ''}</div>`;
    });
    const paginas = [];
    for (let i = 0; i < cartones.length; i += porPagina) paginas.push(cartones.slice(i, i + porPagina).join(''));
    return `<!doctype html><html lang="${idioma}"><head><meta charset="utf-8"><title>Bingo de vocabulario · Serie ${esc(serie)}</title><style>
@page { size: A4 portrait; margin: 10mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: 'Arial Rounded MT Bold', 'Segoe UI', Arial, sans-serif; color: #111; }
.pag { width: 190mm; height: 276mm; display: flex; flex-direction: column; gap: 8mm; break-after: page; }
.pag:last-child { break-after: auto; }
.carton { height: ${uno ? '276mm' : '134mm'}; border: 3px solid ${col.c}; border-radius: 4mm; background: ${col.claro}; padding: 4mm; display: flex; flex-direction: column; gap: 3mm; }
.cab { display: flex; justify-content: space-between; align-items: center; background: ${col.c}; color: #fff; border-radius: 2.5mm; padding: 1.8mm 4mm; font-size: 10pt; }
.tit { font-weight: 900; letter-spacing: .08em; font-size: 17pt; }
.rej { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(3, minmax(0, 1fr)); gap: 2mm; }
.cel { background: #fff; border: 1.5px solid ${col.c}; border-radius: 2.5mm; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1mm; text-align: center; overflow: hidden; }
.img { font-size: ${contenido === 'AMBAS' ? (uno ? 72 : 30) : (uno ? 88 : 60)}pt; line-height: 1.1; font-family: 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif; }
.pal { font-weight: 900; line-height: 1.1; }
.nom { font-size: 11pt; display: flex; gap: 2mm; align-items: flex-end; }
.nom span { flex: 1; border-bottom: 1px solid #555; height: 1em; }
</style></head><body>${paginas.map(p => `<div class="pag">${p}</div>`).join('')}</body></html>`;
}

/** Abre el diálogo de imprimir con los cartones. */
export function imprimirCartones(opciones) {
    const html = opciones.idioma ? htmlCartonesVocab(opciones) : htmlCartones(opciones);
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    Object.assign(iframe.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument;
    doc.open(); doc.write(html); doc.close();
    const lanzar = () => {
        try { iframe.contentWindow.focus(); iframe.contentWindow.print(); } catch { /* bloqueado */ }
        setTimeout(() => iframe.remove(), 60000);
    };
    setTimeout(lanzar, 400);
}
