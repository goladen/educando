// ─── Prepara los datos reales de una estación de esquí para el Slalom 3D ─────
// Uso:  node scripts/esqui/prepararEstacion.mjs cerler [carpetaCache]
//
// 1) Relieve: teselas abiertas Terrarium (AWS Open Data, «elevation-tiles-prod»; fuentes SRTM,
//    EU-DEM, etc.) → rejilla métrica local:
//      · cerca: 10 m/celda alrededor de las pistas   (relieve_cerca.png)
//      · lejos: 60 m/celda en ±25 km (montañas)      (relieve_lejos.png)
//    Cada PNG es RGB de 8 bits con la altura en décimas de metro: h = (R·256 + G) / 10 − 500  (B = 0)
//    (el navegador lo lee exacto con createImageBitmap + canvas, sin perder bits; comprime bien).
// 2) OpenStreetMap (Overpass): pistas de descenso, remontes, bosques y picos → coordenadas locales (m).
// 3) estacion.json con la proyección, los tamaños y la atribución obligatoria.
//
// Proyección local equirectangular alrededor del centro: x = este (m), z = −norte (m).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { decode } from 'fast-png';

const ESTACIONES = {
    cerler: {
        nombre: 'Cerler', zona: 'Benasque (Huesca)',
        centro: [42.559, 0.562], // lat, lon (centro del dominio esquiable)
        radioCerca: 5200, radioLejos: 25000,
    },
    sierranevada: {
        nombre: 'Sierra Nevada', zona: 'Monachil (Granada)',
        centro: [37.093, -3.395],
        radioCerca: 5200, radioLejos: 25000,
    },
};

const clave = process.argv[2];
const E = ESTACIONES[clave];
if (!E) { console.error('Estación desconocida. Opciones:', Object.keys(ESTACIONES).join(', ')); process.exit(1); }
const CACHE = process.argv[3] || path.join(os.tmpdir(), 'pikt-esqui-cache');
const SALIDA = path.join(process.cwd(), 'public', 'esqui', clave);
fs.mkdirSync(CACHE, { recursive: true }); fs.mkdirSync(SALIDA, { recursive: true });
const UA = 'pikt-esqui-datos/1.0';

const [LAT0, LON0] = E.centro;
const MX = 111320 * Math.cos(LAT0 * Math.PI / 180), MZ = 110540;
const aLocal = (lat, lon) => [(lon - LON0) * MX, -(lat - LAT0) * MZ];
const aGeo = (x, z) => [LAT0 - z / MZ, LON0 + x / MX];

// ─── Teselas Terrarium ───────────────────────────────────────────────────────
const lon2x = (lon, z) => (lon + 180) / 360 * 2 ** z;
const lat2y = (lat, z) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z; };
async function tesela(z, x, y) {
    const f = path.join(CACHE, `t_${z}_${x}_${y}.png`);
    if (!fs.existsSync(f)) {
        const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
        const r = await fetch(url, { headers: { 'User-Agent': UA } });
        if (!r.ok) throw new Error(`Tesela ${z}/${x}/${y}: HTTP ${r.status}`);
        fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
        process.stdout.write('.');
    }
    const img = decode(fs.readFileSync(f));
    const ch = img.channels, d = img.data, n = img.width * img.height, h = new Float32Array(n);
    if (img.palette) { for (let i = 0; i < n; i++) { const c = img.palette[d[i]]; h[i] = c[0] * 256 + c[1] + c[2] / 256 - 32768; } }
    else for (let i = 0; i < n; i++) h[i] = d[i * ch] * 256 + d[i * ch + 1] + d[i * ch + 2] / 256 - 32768;
    return { w: img.width, h };
}
/** Rejilla local de lado 2·radio con «paso» metros por celda, remuestreada de las teselas de zoom z. */
async function rejilla(radio, paso, z) {
    const n = Math.round(2 * radio / paso) + 1;
    const [latN, lonO] = aGeo(-radio, -radio), [latS, lonE] = aGeo(radio, radio);
    const x0 = Math.floor(lon2x(lonO, z)), x1 = Math.floor(lon2x(lonE, z)), y0 = Math.floor(lat2y(latN, z)), y1 = Math.floor(lat2y(latS, z));
    console.log(`  zoom ${z}: ${(x1 - x0 + 1) * (y1 - y0 + 1)} teselas`);
    const teselas = new Map();
    for (let tx = x0; tx <= x1; tx++) for (let ty = y0; ty <= y1; ty++) teselas.set(`${tx}_${ty}`, await tesela(z, tx, ty));
    const muestra = (px, py) => { // px, py en píxeles globales del zoom z
        const tx = Math.floor(px / 256), ty = Math.floor(py / 256), T = teselas.get(`${tx}_${ty}`);
        if (!T) return 0;
        const ix = Math.min(255, Math.max(0, Math.floor(px - tx * 256))), iy = Math.min(255, Math.max(0, Math.floor(py - ty * 256)));
        return T.h[iy * 256 + ix];
    };
    const alt = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const [lat, lon] = aGeo(-radio + i * paso, -radio + j * paso);
        const px = lon2x(lon, z) * 256 - 0.5, py = lat2y(lat, z) * 256 - 0.5;
        const fx = Math.floor(px), fy = Math.floor(py), u = px - fx, v = py - fy;
        alt[j * n + i] = (muestra(fx, fy) * (1 - u) + muestra(fx + 1, fy) * u) * (1 - v) + (muestra(fx, fy + 1) * (1 - u) + muestra(fx + 1, fy + 1) * u) * v;
    }
    return { n, paso, radio, alt };
}
function guardarPNG(nombre, R) {
    const d = new Uint8Array(R.n * R.n * 3);
    for (let i = 0; i < R.n * R.n; i++) {
        const v = Math.max(0, Math.min(65535, Math.round((R.alt[i] + 500) * 10))); // décimas de metro
        d[i * 3] = (v >> 8) & 255; d[i * 3 + 1] = v & 255; d[i * 3 + 2] = 0;
    }
    const png = pngRGB(R.n, R.n, d);
    fs.writeFileSync(path.join(SALIDA, nombre), png);
    console.log(`  ${nombre}: ${R.n}×${R.n}, ${(png.length / 1024).toFixed(0)} KB`);
}

/** PNG RGB 8 bits con filtro por fila adaptativo (el relieve es suave: «Up»/«Paeth» comprimen muchísimo). */
function pngRGB(w, h, d) {
    const fila = w * 3, raw = Buffer.alloc((fila + 1) * h);
    const paeth = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
    for (let y = 0; y < h; y++) {
        let mejor = null, mejorSuma = Infinity, mejorTipo = 0;
        for (let tipo = 0; tipo <= 4; tipo++) {
            const out = Buffer.alloc(fila); let suma = 0;
            for (let i = 0; i < fila; i++) {
                const x = d[y * fila + i], a = i >= 3 ? d[y * fila + i - 3] : 0, b = y ? d[(y - 1) * fila + i] : 0, c = (y && i >= 3) ? d[(y - 1) * fila + i - 3] : 0;
                const p = tipo === 0 ? 0 : tipo === 1 ? a : tipo === 2 ? b : tipo === 3 ? ((a + b) >> 1) : paeth(a, b, c);
                const v = (x - p) & 255; out[i] = v; suma += v < 128 ? v : 256 - v;
            }
            if (suma < mejorSuma) { mejorSuma = suma; mejor = out; mejorTipo = tipo; }
        }
        raw[y * (fila + 1)] = mejorTipo; mejor.copy(raw, y * (fila + 1) + 1);
    }
    const trozo = (tipo, datos) => { const len = Buffer.alloc(4); len.writeUInt32BE(datos.length); const td = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]); const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([len, td, crc]); };
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', ihdr), trozo('IDAT', zlib.deflateSync(raw, { level: 9 })), trozo('IEND', Buffer.alloc(0))]);
}

// ─── OpenStreetMap ───────────────────────────────────────────────────────────
async function overpass(consulta, cacheNombre) {
    const f = path.join(CACHE, `${clave}_${cacheNombre}.json`);
    if (!fs.existsSync(f)) {
        const servidores = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass-api.de/api/interpreter'];
        let ok = false;
        for (const [i, url] of servidores.entries()) {
            try {
                const r = await fetch(url, { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(consulta) });
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                const txt = await r.text();
                const js = JSON.parse(txt); // a veces devuelven un error en XML con código 200
                if (!Array.isArray(js.elements)) throw new Error('respuesta sin datos');
                fs.writeFileSync(f, txt); ok = true; break;
            } catch (e) { console.log(`  Overpass (${url.split('/')[2]}): ${e.message}${i < servidores.length - 1 ? ' · reintento…' : ''}`); await new Promise(r => setTimeout(r, 4000)); }
        }
        if (!ok) throw new Error('Overpass no responde; vuelve a probar en un rato');
    }
    return JSON.parse(fs.readFileSync(f, 'utf8'));
}
const r1 = (v) => Math.round(v * 10) / 10;
const linea = (geom) => geom.map(p => aLocal(p.lat, p.lon).map(r1));
const longitud = (pts) => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; };

async function main() {
    console.log(`Estación: ${E.nombre} · caché en ${CACHE}`);
    console.log('Relieve cercano (10 m):');
    const cerca = await rejilla(E.radioCerca, 10, 13); console.log('');
    guardarPNG('relieve_cerca.png', cerca);
    console.log('Relieve lejano (60 m):');
    const lejos = await rejilla(E.radioLejos, 60, 11); console.log('');
    guardarPNG('relieve_lejos.png', lejos);

    // recuadro sur,oeste,norte,este (z positivo = sur)
    const caja = (R) => { const [s, o] = aGeo(-R, R), [n, e] = aGeo(R, -R); return `${s.toFixed(4)},${o.toFixed(4)},${n.toFixed(4)},${e.toFixed(4)}`; };
    const bb = caja(E.radioCerca);
    console.log('OpenStreetMap…');
    const osm = await overpass(`[out:json][timeout:120];(
        way["piste:type"="downhill"](${bb});
        way["aerialway"](${bb});
        way["landuse"="forest"](${bb}); way["natural"="wood"](${bb}); relation["landuse"="forest"](${bb}); relation["natural"="wood"](${bb});
        node["natural"="peak"]["name"](${caja(E.radioLejos)});
        way["building"](${bb});
    );out tags geom;`, 'osm');
    const pistas = [], remontes = [], bosques = [], picos = [], edificios = [];
    for (const el of osm.elements) {
        const t = el.tags || {};
        if (el.type === 'node' && t.natural === 'peak') { const [x, z] = aLocal(el.lat, el.lon); picos.push({ nombre: t.name, ele: Number(t.ele) || null, x: r1(x), z: r1(z) }); continue; }
        if (el.type === 'way' && t['piste:type'] === 'downhill' && el.geometry?.length > 1) {
            const pts = linea(el.geometry);
            pistas.push({ id: el.id, nombre: t.name || t['piste:name'] || '', dificultad: t['piste:difficulty'] || '', area: t.area === 'yes', largo: Math.round(longitud(pts)), puntos: pts });
        } else if (el.type === 'way' && t.aerialway && el.geometry?.length > 1 && !['zip_line', 'goods'].includes(t.aerialway)) {
            remontes.push({ id: el.id, tipo: t.aerialway, nombre: t.name || '', puntos: linea(el.geometry) });
        } else if ((t.landuse === 'forest' || t.natural === 'wood')) {
            if (el.type === 'way' && el.geometry?.length > 3) bosques.push(linea(el.geometry));
            else if (el.type === 'relation') (el.members || []).filter(m => m.role === 'outer' && m.geometry?.length > 3).forEach(m => bosques.push(linea(m.geometry)));
        } else if (el.type === 'way' && t.building && el.geometry?.length > 3) {
            edificios.push({ alto: Number(t['building:levels']) ? Number(t['building:levels']) * 3 : 7, puntos: linea(el.geometry) });
        }
    }
    fs.writeFileSync(path.join(SALIDA, 'osm.json'), JSON.stringify({ pistas, remontes, bosques, picos, edificios }));
    console.log(`  pistas ${pistas.length}, remontes ${remontes.length}, bosques ${bosques.length}, picos ${picos.length}, edificios ${edificios.length} · osm.json ${(fs.statSync(path.join(SALIDA, 'osm.json')).size / 1024).toFixed(0)} KB`);

    fs.writeFileSync(path.join(SALIDA, 'estacion.json'), JSON.stringify({
        clave, nombre: E.nombre, zona: E.zona, centro: E.centro,
        cerca: { n: cerca.n, paso: cerca.paso, radio: cerca.radio, archivo: 'relieve_cerca.png' },
        lejos: { n: lejos.n, paso: lejos.paso, radio: lejos.radio, archivo: 'relieve_lejos.png' },
        atribucion: 'Relieve: Terrarium (AWS Open Data · SRTM, EU-DEM y otras fuentes). Pistas, remontes y bosques: © colaboradores de OpenStreetMap (ODbL).',
        generado: new Date().toISOString().slice(0, 10),
    }, null, 1));
    console.log('Hecho →', SALIDA);
}
main().catch(e => { console.error('\nError:', e.message); process.exit(1); });
