// Estaciones reales del Slalom 3D y sus pistas destacadas (ids de OpenStreetMap).
// Los datos (relieve + OSM) se generan con: node scripts/esqui/prepararEstacion.mjs <clave>
// Archivo aparte y pequeño para que el motor de estaciones (motorEsquiReal.js) solo se cargue al usarlo.
export const ESTACIONES_REALES = {
    cerler: {
        nombre: 'Cerler', zona: 'Benasque (Huesca) · Pirineo aragonés',
        pistas: [
            { id: 27161256, nombre: 'Canal del Gallinero', color: 'roja', nota: '1,4 km · 2600 → 2150 m' },
            { id: 27160513, nombre: 'Cogulla', color: 'roja', nota: '1,3 km · 2350 → 1990 m' },
            { id: 27160859, nombre: 'Ampriu', color: 'azul', nota: '1,6 km · 2250 → 1910 m · más tendida' },
            { id: 49342425, nombre: 'Canal Amplla', color: 'negra', nota: '2,3 km · 2540 → 1900 m · ¡larga!' },
        ],
    },
    sierranevada: {
        nombre: 'Sierra Nevada', zona: 'Monachil (Granada) · Sistema Penibético',
        pistas: [
            { id: 654720885, nombre: 'Copa del Mundo', color: 'roja', nota: '1,0 km · 2590 → 2260 m · la de los Mundiales' },
            { id: 660217636, nombre: 'María José Rienda', color: 'roja', nota: '0,9 km · 2870 → 2580 m' },
            { id: 379464748, nombre: 'Olímpica', color: 'roja', nota: '1,4 km · 3280 → 2930 m · junto al Veleta' },
            { id: 251023004, nombre: 'El Río', color: 'azul', nota: '3,0 km · 2680 → 2140 m · ¡muy larga!' },
            { id: 251023082, nombre: 'Fuente del Tesoro', color: 'negra', nota: '0,9 km · 2640 → 2350 m' },
        ],
    },
};
