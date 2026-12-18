// Catálogo de pruebas de diagnóstico (campo materia: 'mates' por defecto, 'lengua').
// Para añadir otra: un archivo de datos como diagnostico2eso2425.js y meterlo aquí (orden: más reciente primero).
import { DIAG_2ESO_2324 } from './diagnostico2eso2324';
import { DIAG_2ESO_2425 } from './diagnostico2eso2425';
import { DIAG_2ESO_2526 } from './diagnostico2eso2526';
import { DIAG_4EP_2425 } from './diagnostico4ep2425';
import { DIAG_4EP_2526 } from './diagnostico4ep2526';
import { DIAG_LENGUA_2ESO_2425 } from './diagnosticoLengua2eso2425';
import { DIAG_LENGUA_2ESO_2526 } from './diagnosticoLengua2eso2526';
import { DIAG_LENGUA_4EP_2425 } from './diagnosticoLengua4ep2425';
import { DIAG_LENGUA_4EP_2526 } from './diagnosticoLengua4ep2526';
import { DIAG_PISA_ARITMETICA, DIAG_PISA_GEOMETRIA, DIAG_PISA_FUNCIONES, DIAG_PISA_ESTADISTICA } from './diagnosticoPisa';

export const PRUEBAS_DIAGNOSTICO = [
    DIAG_2ESO_2526, DIAG_2ESO_2425, DIAG_2ESO_2324, DIAG_4EP_2526, DIAG_4EP_2425,
    DIAG_PISA_ARITMETICA, DIAG_PISA_GEOMETRIA, DIAG_PISA_FUNCIONES, DIAG_PISA_ESTADISTICA,
    DIAG_LENGUA_2ESO_2526, DIAG_LENGUA_2ESO_2425, DIAG_LENGUA_4EP_2526, DIAG_LENGUA_4EP_2425,
];

// Pruebas PISA (4.º ESO): van en su propio apartado en Pruebas oficiales y en el PDF
export const esPisa = p => String(p?.id || '').startsWith('pisa_');
export const buscarPrueba = id => PRUEBAS_DIAGNOSTICO.find(p => p.id === id) || null;
export const pdfParte = (prueba, parte) => parte.pdf || prueba.pdf;
// Minutos orientativos por parte (en la prueba oficial, unos 3 minutos por ítem)
export const minutosParte = parte => Math.max(10, parte.items.length * 3);

// Página del CEFyCA (Aragón) con todas las pruebas liberadas de evaluaciones nacionales e internacionales
export const URL_PRUEBAS_LIBERADAS = 'https://cefyca.catedu.es/acceso-a-pruebas-liberadas-de-evaluaciones-nacionales-e-internacionales/';
