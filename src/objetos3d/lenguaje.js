// «Diseña tu objeto»: minilenguaje para construir objetos 3D con piezas sencillas.
// Lo escribe el alumno a mano o su IA (con el prompt de prompts.js). NO es JavaScript: la web lo
// interpreta, así que es seguro meter los objetos de todos en la misma clase.
//
//   objeto "Cohete" mesa                 ← nombre y sitio: mesa (hasta 40 cm) | suelo (hasta 1,2 m)
//   cilindro 0.08 0.4 color blanco en 0 0.2 0
//   caja 0.04 0.12 0.1 color azul en 0.08 0.06 0 repetir 3 girando 120
//   esfera 0.05 color amarillo en 0 0.5 0 brillo nombre "luz"
//   siempre flotar
//   siempre girar "luz" 90
//   al tocar saltar y sonido "ding" y decir "¡Hola!"
//
// Medidas en metros; y = altura (el suelo es y = 0); el objeto, centrado en x = 0, z = 0.

export const MAX_PIEZAS = 60;
export const SITIOS = { mesa: { nombre: 'Encima del pupitre', max: 0.4 }, suelo: { nombre: 'En el suelo', max: 1.2 } };
export const COLORES = {
    rojo: '#e53935', azul: '#1e88e5', verde: '#43a047', amarillo: '#fdd835', naranja: '#fb8c00', morado: '#8e24aa',
    rosa: '#f48fb1', blanco: '#f5f5f5', negro: '#212121', gris: '#9e9e9e', marron: '#795548', celeste: '#81d4fa',
    turquesa: '#26c6da', lima: '#c0ca33', dorado: '#d4a017', plateado: '#c0c0c0', beige: '#e8d5b5', granate: '#8e2430',
    azuloscuro: '#1a237e', verdeoscuro: '#1b5e20', crema: '#fff3d6', carne: '#f1c9a5', cielo: '#b3e5fc', violeta: '#b39ddb',
};
// Tipo → nombres de sus medidas (en orden) y valor por defecto
export const PIEZAS = {
    caja: { medidas: ['ancho', 'alto', 'fondo'], def: [0.1, 0.1, 0.1] },
    esfera: { medidas: ['radio'], def: [0.05] },
    cilindro: { medidas: ['radio', 'alto'], def: [0.05, 0.1] },
    cono: { medidas: ['radio', 'alto'], def: [0.05, 0.1] },
    piramide: { medidas: ['lado', 'alto'], def: [0.1, 0.1] },
    toro: { medidas: ['radio', 'grosor'], def: [0.06, 0.015] },
    capsula: { medidas: ['radio', 'alto'], def: [0.03, 0.1] },
};
export const SIEMPRE = ['girar', 'flotar', 'latir', 'balancear', 'parpadear'];
export const ACCIONES = ['girar', 'saltar', 'latir', 'despegar', 'temblar', 'cambiar color', 'sonido', 'decir', 'encender', 'apagar'];
export const SONIDOS = ['ding', 'campana', 'tambor', 'pito', 'boing', 'aplauso', 'laser', 'magia'];

const sinTildes = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const num = t => (t != null && /^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/.test(t) ? parseFloat(t.replace(',', '.')) : NaN);
const r3 = n => Math.round(n * 1000) / 1000;
export const fmt = n => String(r3(n)); // números en el código: punto decimal, 3 decimales como mucho

/** Trocea una línea respetando "textos entre comillas" (devuelve { t, cita }). */
function trocear(linea) {
    const out = [], re = /"([^"]*)"|“([^”]*)”|(\S+)/g; let m;
    while ((m = re.exec(linea))) out.push(m[3] != null ? { t: m[3], cita: false } : { t: m[1] ?? m[2], cita: true });
    return out;
}
/** Color con nombre (rojo, azul oscuro…) o #hex → '#rrggbb', o null. */
export function leerColor(palabras) {
    const s = sinTildes(palabras.join('')).replace(/\s/g, '');
    if (COLORES[s]) return COLORES[s];
    if (/^#[0-9a-f]{6}$/i.test(palabras[0] || '')) return palabras[0].toLowerCase();
    if (/^#[0-9a-f]{3}$/i.test(palabras[0] || '')) return '#' + palabras[0].slice(1).split('').map(c => c + c).join('').toLowerCase();
    return null;
}
export const nombreColor = hex => Object.entries(COLORES).find(([, v]) => v === hex)?.[0] || hex;

/**
 * Lee el código. Devuelve { nombre, sitio, piezas, siempre, alTocar, errores, avisos }.
 * Cada pieza lleva `linea` (índice) para poder reescribirla al moldearla con el ratón.
 */
export function leerCodigo(codigo) {
    const res = { nombre: 'Mi objeto', sitio: 'mesa', piezas: [], siempre: [], alTocar: [], errores: [], avisos: [] };
    const err = (linea, msg) => res.errores.push({ linea, msg });
    String(codigo || '').split('\n').forEach((bruta, linea) => {
        const limpia = bruta.replace(/(^|\s)(#|\/\/).*$/, '').trim(); // comentarios con # o //
        if (!limpia) return;
        const tk = trocear(limpia), p0 = sinTildes(tk[0].t);
        if (p0 === 'objeto') {
            const n = tk.find(t => t.cita); if (n) res.nombre = n.t.slice(0, 40);
            const s = tk.map(t => sinTildes(t.t)).find(t => SITIOS[t]); if (s) res.sitio = s;
            return;
        }
        if (p0 === 'siempre') return leerSiempre(tk.slice(1), linea, res, err);
        if (p0 === 'al' && sinTildes(tk[1]?.t || '') === 'tocar') return leerAcciones(tk.slice(2), linea, res, err);
        if (PIEZAS[p0]) return leerPieza(p0, tk.slice(1), linea, res, err);
        // Una línea sin números que no es una instrucción es casi seguro un comentario al que se le ha caído
        // el # (las IAs muestran «# texto» como título y al copiarlo se pierde): se ignora.
        if (tk.filter(t => !Number.isNaN(num(t.t))).length * 2 < tk.length || /^(-{2,}|=+|\*+)/.test(limpia)) return; // pocas cifras = texto
        err(linea, `No conozco «${tk[0].t}». Las líneas empiezan por: objeto, ${Object.keys(PIEZAS).join(', ')}, siempre o al tocar.`);
    });
    const total = res.piezas.reduce((s, p) => s + p.repetir.n, 0);
    if (total > MAX_PIEZAS) res.errores.push({ linea: -1, msg: `Hay ${total} piezas y el máximo es ${MAX_PIEZAS} (cuentan las repetidas).` });
    return res;
}

function leerPieza(tipo, tk, linea, res, err) {
    const def = PIEZAS[tipo], p = { tipo, linea, medidas: [...def.def], color: COLORES.gris, en: [0, 0, 0], giro: [0, 0, 0], brillo: false, nombre: '', repetir: { n: 1, cada: [0, 0, 0], girando: 0 } };
    let i = 0;
    for (let k = 0; k < def.medidas.length && i < tk.length && !Number.isNaN(num(tk[i].t)); k++, i++) {
        const v = num(tk[i].t);
        if (v <= 0 || v > 2) { err(linea, `La medida «${def.medidas[k]}» tiene que estar entre 0 y 2 metros.`); return; }
        p.medidas[k] = v;
    }
    const tres = (nombre) => {
        const v = [num(tk[i]?.t), num(tk[i + 1]?.t), num(tk[i + 2]?.t)];
        if (v.some(Number.isNaN)) { err(linea, `Después de «${nombre}» van 3 números (x y z).`); return null; }
        i += 3; return v;
    };
    while (i < tk.length) {
        const w = sinTildes(tk[i].t); i++;
        if (w === 'color') {
            // el color puede ser de una o dos palabras (azul oscuro)
            const c2 = leerColor([tk[i]?.t || '', tk[i + 1]?.t || '']), c1 = leerColor([tk[i]?.t || '']);
            if (c2 && tk[i + 1] && !/^#/.test(tk[i].t) && c2 !== c1) { p.color = c2; i += 2; } else if (c1) { p.color = c1; i += 1; }
            else { err(linea, `No conozco el color «${tk[i]?.t || ''}». Prueba con: ${Object.keys(COLORES).slice(0, 12).join(', ')}… o un #código.`); return; }
        } else if (w === 'en') { const v = tres('en'); if (!v) return; p.en = v; }
        else if (w === 'giro') { const v = tres('giro'); if (!v) return; p.giro = v; }
        else if (w === 'brillo') p.brillo = true;
        else if (w === 'nombre') { if (!tk[i]?.cita) { err(linea, 'Después de «nombre» va un nombre entre comillas, por ejemplo nombre "rueda".'); return; } p.nombre = tk[i].t.slice(0, 20); i++; }
        else if (w === 'repetir') {
            const n = num(tk[i]?.t); if (!Number.isInteger(n) || n < 1 || n > 30) { err(linea, '«repetir» necesita un número entero de 1 a 30.'); return; }
            p.repetir.n = n; i++;
            while (i < tk.length) {
                const x = sinTildes(tk[i].t);
                if (x === 'cada') { i++; const v = tres('cada'); if (!v) return; p.repetir.cada = v; }
                else if (x === 'girando') { const g = num(tk[i + 1]?.t); if (Number.isNaN(g)) { err(linea, 'Después de «girando» van los grados, por ejemplo girando 90.'); return; } p.repetir.girando = g; i += 2; }
                else break;
            }
        } else { err(linea, `No entiendo «${tk[i - 1].t}» en una pieza. Puedes usar: color, en, giro, brillo, nombre, repetir.`); return; }
    }
    if (p.en.some(v => Math.abs(v) > 1.5)) res.avisos.push({ linea, msg: 'Esta pieza está muy lejos del centro.' });
    res.piezas.push(p);
}

function leerSiempre(tk, linea, res, err) {
    const w = sinTildes(tk[0]?.t || '');
    if (!SIEMPRE.includes(w)) { err(linea, `Después de «siempre» puede ir: ${SIEMPRE.join(', ')}.`); return; }
    let objetivo = '', i = 1;
    if (tk[i]?.cita) { objetivo = tk[i].t; i++; }
    const v = num(tk[i]?.t), eje = ['x', 'y', 'z'].includes(sinTildes(tk[i + (Number.isNaN(v) ? 0 : 1)]?.t || '')) ? sinTildes(tk[i + (Number.isNaN(v) ? 0 : 1)].t) : 'y';
    res.siempre.push({ tipo: w, objetivo, valor: Number.isNaN(v) ? null : v, eje, linea });
}

function leerAcciones(tk, linea, res, err) {
    // separadas por «y»
    const grupos = [[]];
    tk.forEach(t => { if (!t.cita && sinTildes(t.t) === 'y') grupos.push([]); else grupos[grupos.length - 1].push(t); });
    for (const g of grupos) {
        if (!g.length) continue;
        let w = sinTildes(g[0].t), resto = g.slice(1);
        if (w === 'cambiar' && sinTildes(resto[0]?.t || '') === 'color') { w = 'cambiar color'; resto = resto.slice(1); }
        if (!ACCIONES.includes(w)) { err(linea, `«al tocar» admite: ${ACCIONES.join(', ')}.`); return; }
        const a = { tipo: w, linea };
        if (resto[0]?.cita && w !== 'decir' && w !== 'sonido') { a.objetivo = resto[0].t; resto = resto.slice(1); }
        if (w === 'cambiar color') { a.color = leerColor(resto.map(t => t.t)) || leerColor([resto[0]?.t || '']); if (!a.color) { err(linea, '«cambiar color» necesita un color, por ejemplo: cambiar color rojo.'); return; } }
        if (w === 'sonido') { a.sonido = sinTildes(resto[0]?.t || 'ding'); if (!SONIDOS.includes(a.sonido)) { err(linea, `Sonidos que hay: ${SONIDOS.join(', ')}.`); return; } }
        if (w === 'decir') { if (!resto[0]?.cita) { err(linea, 'Después de «decir» va el texto entre comillas, por ejemplo: decir "¡Hola!"'); return; } a.texto = resto[0].t.slice(0, 120); }
        res.alTocar.push(a);
    }
}

/** Una pieza → su línea de código (al moldearla con el ratón se reescribe solo esa línea). */
export function escribirPieza(p) {
    const partes = [p.tipo, ...p.medidas.map(fmt), 'color', nombreColor(p.color), 'en', ...p.en.map(fmt)];
    if (p.giro.some(v => Math.abs(v) > 0.01)) partes.push('giro', ...p.giro.map(v => fmt(Math.round(v))));
    if (p.brillo) partes.push('brillo');
    if (p.nombre) partes.push('nombre', `"${p.nombre}"`);
    if (p.repetir.n > 1) {
        partes.push('repetir', String(p.repetir.n));
        if (p.repetir.cada.some(v => v)) partes.push('cada', ...p.repetir.cada.map(fmt));
        if (p.repetir.girando) partes.push('girando', fmt(p.repetir.girando));
    }
    return partes.join(' ');
}
/** Sustituye la línea `linea` del código por `texto` (o la borra si texto === null). */
export function cambiarLinea(codigo, linea, texto) {
    const ls = String(codigo).split('\n');
    if (texto === null) ls.splice(linea, 1); else ls[linea] = texto;
    return ls.join('\n');
}
/** Añade una línea de pieza detrás de la última pieza (o al final). */
export function anadirLinea(codigo, texto, tras = -1) {
    const ls = String(codigo).split('\n');
    ls.splice(tras >= 0 ? tras + 1 : ls.length, 0, texto);
    return ls.join('\n');
}

export const EJEMPLO = `objeto "Cohete" mesa
# cuerpo
cilindro 0.05 0.22 color blanco en 0 0.15 0
cono 0.05 0.08 color rojo en 0 0.3 0
esfera 0.02 color celeste en 0 0.18 0.045 brillo nombre "ventana"
# aletas: una caja repetida 3 veces girando
caja 0.008 0.07 0.06 color azul en 0 0.07 0.05 repetir 3 girando 120
cilindro 0.035 0.03 color naranja en 0 0.025 0 brillo
siempre flotar
siempre parpadear "ventana"
al tocar despegar y sonido "laser" y decir "¡3, 2, 1… despegue!"`;
