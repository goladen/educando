// Worker: detecta las tarjetas fuera del hilo principal para que la pizarra no se trabe.
// Recibe { id, width, height, buffer (RGBA), maxTarjeta, tipo ('letras' | 'numeros') } y devuelve { id, detecciones, ms }.
import { crearDetector } from './detectorTarjetas.js';

let det = null;
let maxActual = 0;
let tipoActual = '';

self.onmessage = (e) => {
  const { id, width, height, buffer, maxTarjeta, tipo = 'letras' } = e.data;
  if (!det || maxTarjeta !== maxActual || tipo !== tipoActual) {
    det = crearDetector({ maxTarjeta, tipo });
    maxActual = maxTarjeta;
    tipoActual = tipo;
  }
  const t0 = performance.now();
  let detecciones = [];
  try {
    detecciones = det.detectar({ width, height, data: new Uint8ClampedArray(buffer) });
  } catch {
    detecciones = [];
  }
  self.postMessage({ id, detecciones, ms: performance.now() - t0, buffer }, [buffer]);
};
