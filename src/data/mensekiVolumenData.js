// src/data/mensekiVolumenData.js
// Retos Menseki 3D (volúmenes con prismas rectangulares). Coordenadas visuales, no a escala.
// cajas: { id, x, y, z, w, h, d, vol }  x = largo (→), y = alto (↑), z = fondo (hacia quien mira)
//        vol: número, "?" (incógnita) o null (sin dato)
// cotas: { eje: 'x'|'y'|'z', desde: [x, y, z], hasta: [x, y, z], valor }  (valor: número o "?")
// Cada reto está comprobado con comprobarReto3d (components/MathWorld/Menseki/volumen/motor3d.js).

export const MENSEKI_3D = [
  // ==========================================
  // PRIMARIA (6.º de Primaria · 1.º ESO)
  // ==========================================
  {
    id: "vol-prim-01",
    nivel: "primaria",
    dificultad: 1,
    grado: "facil",
    titulo: "Una caja",
    cajas: [
      { id: "A", x: 0, y: 0, z: 0, w: 3, h: 2, d: 2, vol: "?" }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 2], hasta: [3, 0, 2], valor: 5 },
      { eje: "y", desde: [3, 0, 0], hasta: [3, 2, 0], valor: 2 },
      { eje: "z", desde: [3, 0, 0], hasta: [3, 0, 2], valor: 3 }
    ],
    solucion: 30,
    unidad: "cm³",
    pista: "El volumen de un prisma rectangular es largo × alto × fondo.",
    explicacion: "Volumen = 5 × 2 × 3 = 30 cm³."
  },
  {
    id: "vol-prim-02",
    nivel: "primaria",
    dificultad: 1,
    grado: "facil",
    titulo: "Falta el alto",
    cajas: [
      { id: "A", x: 0, y: 0, z: 0, w: 3, h: 2, d: 2, vol: 24 }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 2], hasta: [3, 0, 2], valor: 4 },
      { eje: "z", desde: [3, 0, 0], hasta: [3, 0, 2], valor: 3 },
      { eje: "y", desde: [3, 0, 0], hasta: [3, 2, 0], valor: "?" }
    ],
    solucion: 2,
    unidad: "cm",
    pista: "Calcula primero el área de la base (largo × fondo).",
    explicacion: "Área de la base = 4 × 3 = 12 cm². Alto = 24 ÷ 12 = 2 cm."
  },
  {
    id: "vol-prim-03",
    nivel: "primaria",
    dificultad: 2,
    grado: "facil",
    titulo: "Dos cajas en fila",
    cajas: [
      { id: "A", x: 0, y: 0, z: 0, w: 2, h: 2, d: 2, vol: 24 },
      { id: "B", x: 2, y: 0, z: 0, w: 3, h: 2, d: 2, vol: "?" }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 2], hasta: [2, 0, 2], valor: 4 },
      { eje: "x", desde: [2, 0, 2], hasta: [5, 0, 2], valor: 6 },
      { eje: "z", desde: [5, 0, 0], hasta: [5, 0, 2], valor: 3 }
    ],
    solucion: 36,
    unidad: "cm³",
    pista: "Las dos cajas tienen el mismo alto y el mismo fondo. Averigua el alto con la caja A.",
    explicacion: "Base de A = 4 × 3 = 12 cm². Alto = 24 ÷ 12 = 2 cm. Volumen de B = 6 × 2 × 3 = 36 cm³."
  },
  {
    id: "vol-prim-04",
    nivel: "primaria",
    dificultad: 2,
    grado: "medio",
    titulo: "Torre de dos pisos",
    cajas: [
      { id: "A", x: 0, y: 2, z: 0, w: 2, h: 2, d: 2, vol: "?" },
      { id: "B", x: 0, y: 0, z: 0, w: 2, h: 2, d: 2, vol: 60 }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 2], hasta: [2, 0, 2], valor: 5 },
      { eje: "z", desde: [2, 0, 0], hasta: [2, 0, 2], valor: 4 },
      { eje: "y", desde: [2, 0, 0], hasta: [2, 4, 0], valor: 5 }
    ],
    solucion: 40,
    unidad: "cm³",
    pista: "Los dos pisos tienen la misma base. Con el piso de abajo sabrás cuánto mide su alto.",
    explicacion: "Base = 5 × 4 = 20 cm². Alto de B = 60 ÷ 20 = 3 cm. Alto de A = 5 − 3 = 2 cm. Volumen de A = 20 × 2 = 40 cm³."
  },
  {
    id: "vol-prim-05",
    nivel: "primaria",
    dificultad: 2,
    grado: "medio",
    titulo: "Lo que falta del bloque",
    cajas: [
      { id: "A", x: 0, y: 0, z: 0, w: 2, h: 2, d: 2, vol: 36 },
      { id: "B", x: 2, y: 0, z: 0, w: 3, h: 2, d: 2, vol: "?" }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 2], hasta: [5, 0, 2], valor: 10 },
      { eje: "y", desde: [5, 0, 0], hasta: [5, 2, 0], valor: 4 },
      { eje: "z", desde: [5, 0, 0], hasta: [5, 0, 2], valor: 3 }
    ],
    solucion: 84,
    unidad: "cm³",
    pista: "Calcula el volumen del bloque entero y réstale la caja que ya conoces.",
    explicacion: "Volumen del bloque = 10 × 4 × 3 = 120 cm³. Volumen de B = 120 − 36 = 84 cm³."
  },
  {
    id: "vol-prim-06",
    nivel: "primaria",
    dificultad: 3,
    grado: "medio",
    titulo: "Cuatro cajas en el suelo",
    cajas: [
      { id: "A", x: 0, y: 0, z: 3, w: 2, h: 2, d: 2, vol: 24 },
      { id: "B", x: 2, y: 0, z: 3, w: 3, h: 2, d: 2, vol: 36 },
      { id: "C", x: 0, y: 0, z: 0, w: 2, h: 2, d: 3, vol: 40 },
      { id: "D", x: 2, y: 0, z: 0, w: 3, h: 2, d: 3, vol: "?" }
    ],
    cotas: [
      { eje: "y", desde: [5, 0, 0], hasta: [5, 2, 0], valor: 2 },
      { eje: "x", desde: [0, 0, 5], hasta: [2, 0, 5], valor: 4 }
    ],
    solucion: 60,
    unidad: "cm³",
    pista: "Todas las cajas miden 2 cm de alto: divide cada volumen entre 2 y tendrás el área de su base.",
    explicacion: "Base de A = 24 ÷ 2 = 12 cm² → fondo de A = 12 ÷ 4 = 3 cm. Base de B = 36 ÷ 2 = 18 cm² → largo de B = 18 ÷ 3 = 6 cm. Base de C = 40 ÷ 2 = 20 cm² → fondo de C = 20 ÷ 4 = 5 cm. Volumen de D = 6 × 2 × 5 = 60 cm³."
  },

  {
    id: "vol-prim-07",
    nivel: "primaria",
    dificultad: 3,
    grado: "medio",
    titulo: "Tres cajas en fila",
    cajas: [
      { id: "A", x: 0, y: 0, z: 0, w: 2, h: 2, d: 2, vol: 24 },
      { id: "B", x: 2, y: 0, z: 0, w: 2, h: 2, d: 2, vol: "?" },
      { id: "C", x: 4, y: 0, z: 0, w: 3, h: 2, d: 2, vol: 40 }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 2], hasta: [7, 0, 2], valor: 12 },
      { eje: "y", desde: [7, 0, 0], hasta: [7, 2, 0], valor: 2 },
      { eje: "z", desde: [7, 0, 0], hasta: [7, 0, 2], valor: 4 }
    ],
    solucion: 32,
    unidad: "cm³",
    pista: "Las tres cajas tienen la misma cara lateral (alto × fondo). Calcúlala y divide.",
    explicacion: "Cara lateral = 2 × 4 = 8 cm². Largo de A = 24 ÷ 8 = 3 cm. Largo de C = 40 ÷ 8 = 5 cm. Largo de B = 12 − 3 − 5 = 4 cm. Volumen de B = 8 × 4 = 32 cm³."
  },
  {
    id: "vol-prim-08",
    nivel: "primaria",
    dificultad: 4,
    grado: "dificil",
    titulo: "La L en el suelo",
    cajas: [
      { id: "A", x: 0, y: 0, z: 2, w: 2, h: 2, d: 3, vol: 24 },
      { id: "B", x: 2, y: 0, z: 2, w: 3, h: 2, d: 3, vol: "?" },
      { id: "C", x: 0, y: 0, z: 0, w: 2, h: 2, d: 2, vol: 16 }
    ],
    cotas: [
      { eje: "x", desde: [2, 0, 5], hasta: [5, 0, 5], valor: 5 },
      { eje: "z", desde: [0, 2, 0], hasta: [0, 2, 5], valor: 5 },
      { eje: "y", desde: [0, 0, 5], hasta: [0, 2, 5], valor: 2 }
    ],
    solucion: 30,
    unidad: "cm³",
    pista: "Junta A y C: forman un prisma de 5 cm de fondo y 2 cm de alto.",
    explicacion: "Volumen de A + C = 24 + 16 = 40 cm³. Cara lateral de A + C = 2 × 5 = 10 cm² → largo de A = 40 ÷ 10 = 4 cm. Base de A = 24 ÷ 2 = 12 cm² → fondo de A = 12 ÷ 4 = 3 cm. Volumen de B = 5 × 2 × 3 = 30 cm³ (mismo alto y fondo que A)."
  },
  {
    id: "vol-prim-09",
    nivel: "primaria",
    dificultad: 4,
    grado: "dificil",
    titulo: "Escalera de tres peldaños",
    cajas: [
      { id: "A", x: 0, y: 0, z: 0, w: 3, h: 2, d: 2, vol: 12 },
      { id: "B", x: 3, y: 0, z: 0, w: 3, h: 3, d: 2, vol: 36 },
      { id: "C", x: 6, y: 0, z: 0, w: 3, h: 4, d: 2, vol: "?" }
    ],
    cotas: [
      { eje: "y", desde: [0, 0, 2], hasta: [0, 2, 2], valor: 2 },
      { eje: "y", desde: [3, 2, 2], hasta: [3, 3, 2], valor: 2 },
      { eje: "y", desde: [9, 0, 0], hasta: [9, 4, 0], valor: 6 },
      { eje: "z", desde: [9, 0, 0], hasta: [9, 0, 2], valor: 3 },
      { eje: "x", desde: [0, 0, 2], hasta: [9, 0, 2], valor: 9 }
    ],
    solucion: 72,
    unidad: "cm³",
    pista: "Sube peldaño a peldaño: con A sabrás su largo; el alto de B es el de A más el escalón.",
    explicacion: "Cara lateral de A = 2 × 3 = 6 cm² → largo de A = 12 ÷ 6 = 2 cm. Alto de B = 2 + 2 = 4 cm. Cara lateral de B = 4 × 3 = 12 cm² → largo de B = 36 ÷ 12 = 3 cm. Largo de C = 9 − 2 − 3 = 4 cm. Volumen de C = 4 × 6 × 3 = 72 cm³."
  },
  {
    id: "vol-prim-10",
    nivel: "primaria",
    dificultad: 4,
    grado: "dificil",
    titulo: "Estantería pequeña",
    cajas: [
      { id: "A", x: 0, y: 3, z: 0, w: 2, h: 2, d: 2, vol: 12 },
      { id: "B", x: 2, y: 3, z: 0, w: 3, h: 2, d: 2, vol: 20 },
      { id: "C", x: 0, y: 0, z: 0, w: 2, h: 3, d: 2, vol: 24 },
      { id: "D", x: 2, y: 0, z: 0, w: 3, h: 3, d: 2, vol: "?" }
    ],
    cotas: [
      { eje: "z", desde: [5, 0, 0], hasta: [5, 0, 2], valor: 2 },
      { eje: "x", desde: [0, 0, 2], hasta: [2, 0, 2], valor: 3 }
    ],
    solucion: 40,
    unidad: "cm³",
    pista: "A y C tienen la misma base (3 × 2). Úsala para hallar los dos altos.",
    explicacion: "Base de A = 3 × 2 = 6 cm² → alto de arriba = 12 ÷ 6 = 2 cm y alto de abajo = 24 ÷ 6 = 4 cm. Cara lateral de B = 2 × 2 = 4 cm² → largo de B = 20 ÷ 4 = 5 cm. Volumen de D = 5 × 4 × 2 = 40 cm³."
  },
  // ==========================================
  // SECUNDARIA (1.º a 4.º de ESO)
  // ==========================================
  {
    id: "vol-sec-01",
    nivel: "secundaria",
    dificultad: 3,
    grado: "facil",
    titulo: "El escalón",
    cajas: [
      { id: "A", x: 0, y: 2, z: 0, w: 2, h: 2, d: 2, vol: "?" },
      { id: "B", x: 0, y: 0, z: 0, w: 5, h: 2, d: 2, vol: 90 }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 2], hasta: [5, 0, 2], valor: 9 },
      { eje: "y", desde: [5, 0, 0], hasta: [5, 2, 0], valor: 2 },
      { eje: "y", desde: [0, 0, 2], hasta: [0, 4, 2], valor: 5 },
      { eje: "x", desde: [0, 4, 2], hasta: [2, 4, 2], valor: 4 }
    ],
    solucion: 60,
    unidad: "cm³",
    pista: "El fondo es el mismo en las dos piezas. Sácalo con la pieza de abajo.",
    explicacion: "Cara de delante de B = 9 × 2 = 18 cm². Fondo = 90 ÷ 18 = 5 cm. Alto de A = 5 − 2 = 3 cm. Volumen de A = 4 × 3 × 5 = 60 cm³."
  },
  {
    id: "vol-sec-02",
    nivel: "secundaria",
    dificultad: 3,
    grado: "facil",
    titulo: "Dos torres",
    cajas: [
      { id: "A", x: 0, y: 0, z: 0, w: 2, h: 4, d: 2, vol: "?" },
      { id: "B", x: 2, y: 0, z: 0, w: 2, h: 2, d: 2, vol: 30 }
    ],
    cotas: [
      { eje: "x", desde: [0, 4, 2], hasta: [2, 4, 2], valor: 4 },
      { eje: "x", desde: [0, 0, 2], hasta: [4, 0, 2], valor: 9 },
      { eje: "y", desde: [4, 0, 0], hasta: [4, 2, 0], valor: 2 },
      { eje: "y", desde: [0, 0, 2], hasta: [0, 4, 2], valor: 7 }
    ],
    solucion: 84,
    unidad: "cm³",
    pista: "Las dos torres tienen el mismo fondo. Averígualo con la torre baja.",
    explicacion: "Largo de B = 9 − 4 = 5 cm. Cara de delante de B = 5 × 2 = 10 cm². Fondo = 30 ÷ 10 = 3 cm. Volumen de A = 4 × 7 × 3 = 84 cm³."
  },
  {
    id: "vol-sec-03",
    nivel: "secundaria",
    dificultad: 4,
    grado: "medio",
    titulo: "Suelo de baldosas",
    cajas: [
      { id: "A", x: 0, y: 0, z: 3, w: 2, h: 2, d: 2, vol: 36 },
      { id: "B", x: 2, y: 0, z: 3, w: 3, h: 2, d: 2, vol: 60 },
      { id: "C", x: 0, y: 0, z: 0, w: 2, h: 2, d: 3, vol: 54 },
      { id: "D", x: 2, y: 0, z: 0, w: 3, h: 2, d: 3, vol: "?" }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 5], hasta: [2, 0, 5], valor: 3 },
      { eje: "z", desde: [5, 0, 3], hasta: [5, 0, 5], valor: 4 }
    ],
    solucion: 90,
    unidad: "cm³",
    pista: "Con A conoces dos aristas: saca primero el alto, que es el mismo para todas.",
    explicacion: "Base de A = 3 × 4 = 12 cm² → alto = 36 ÷ 12 = 3 cm. Cara lateral de B = 3 × 4 = 12 cm² → largo de B = 60 ÷ 12 = 5 cm. Cara de delante de C = 3 × 3 = 9 cm² → fondo de C = 54 ÷ 9 = 6 cm. Volumen de D = 5 × 3 × 6 = 90 cm³."
  },
  {
    id: "vol-sec-04",
    nivel: "secundaria",
    dificultad: 4,
    grado: "medio",
    titulo: "Estantería de cuatro huecos",
    cajas: [
      { id: "A", x: 0, y: 3, z: 0, w: 2, h: 2, d: 2, vol: 40 },
      { id: "B", x: 2, y: 3, z: 0, w: 3, h: 2, d: 2, vol: 60 },
      { id: "C", x: 0, y: 0, z: 0, w: 2, h: 3, d: 2, vol: 60 },
      { id: "D", x: 2, y: 0, z: 0, w: 3, h: 3, d: 2, vol: "?" }
    ],
    cotas: [
      { eje: "z", desde: [5, 0, 0], hasta: [5, 0, 2], valor: 5 },
      { eje: "x", desde: [0, 0, 2], hasta: [5, 0, 2], valor: 10 }
    ],
    solucion: 90,
    unidad: "cm³",
    pista: "Junta A y B: forman una fila de 10 cm de largo y 5 cm de fondo.",
    explicacion: "Volumen de A + B = 40 + 60 = 100 cm³. Cara de delante de A + B = 100 ÷ 5 = 20 cm² → alto de arriba = 20 ÷ 10 = 2 cm. Largo de A = 40 ÷ (2 × 5) = 4 cm → largo de B = 10 − 4 = 6 cm. Alto de C = 60 ÷ (4 × 5) = 3 cm. Volumen de D = 6 × 3 × 5 = 90 cm³."
  },
  {
    id: "vol-sec-05",
    nivel: "secundaria",
    dificultad: 5,
    grado: "dificil",
    titulo: "Cubo de ocho piezas",
    cajas: [
      { id: "A", x: 0, y: 3, z: 3, w: 2, h: 2, d: 2, vol: 18 },
      { id: "B", x: 2, y: 3, z: 3, w: 3, h: 2, d: 2, vol: null },
      { id: "C", x: 0, y: 3, z: 0, w: 2, h: 2, d: 3, vol: 24 },
      { id: "D", x: 2, y: 3, z: 0, w: 3, h: 2, d: 3, vol: 40 },
      { id: "E", x: 0, y: 0, z: 3, w: 2, h: 3, d: 2, vol: 36 },
      { id: "F", x: 2, y: 0, z: 3, w: 3, h: 3, d: 2, vol: null },
      { id: "G", x: 0, y: 0, z: 0, w: 2, h: 3, d: 3, vol: null },
      { id: "H", x: 2, y: 0, z: 0, w: 3, h: 3, d: 3, vol: "?" }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 5], hasta: [2, 0, 5], valor: 3 },
      { eje: "y", desde: [5, 3, 0], hasta: [5, 5, 0], valor: 2 }
    ],
    solucion: 80,
    unidad: "cm³",
    pista: "Empieza por A, la pieza de arriba a la izquierda: conoces su largo y su alto.",
    explicacion: "Cara de delante de A = 3 × 2 = 6 cm² → fondo de delante = 18 ÷ 6 = 3 cm. Fondo de atrás = 24 ÷ 6 = 4 cm (C tiene la misma cara de delante que A). Cara lateral de D = 2 × 4 = 8 cm² → largo de la derecha = 40 ÷ 8 = 5 cm. Alto de abajo = 36 ÷ (3 × 3) = 4 cm (E). Volumen de H = 5 × 4 × 4 = 80 cm³."
  },
  {
    id: "vol-sec-06",
    nivel: "secundaria",
    dificultad: 3,
    grado: "facil",
    titulo: "Restar lo que sobra",
    cajas: [
      { id: "A", x: 0, y: 2, z: 0, w: 2, h: 3, d: 2, vol: 48 },
      { id: "B", x: 2, y: 2, z: 0, w: 3, h: 3, d: 2, vol: "?" },
      { id: "C", x: 0, y: 0, z: 0, w: 5, h: 2, d: 2, vol: 60 }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 2], hasta: [5, 0, 2], valor: 10 },
      { eje: "y", desde: [5, 0, 0], hasta: [5, 5, 0], valor: 6 },
      { eje: "z", desde: [5, 0, 0], hasta: [5, 0, 2], valor: 3 }
    ],
    solucion: 72,
    unidad: "cm³",
    pista: "No hace falta medir B: calcula el volumen del bloque entero y resta las otras piezas.",
    explicacion: "Volumen del bloque = 10 × 6 × 3 = 180 cm³. Volumen de B = 180 − 48 − 60 = 72 cm³."
  },
  {
    id: "vol-sec-07",
    nivel: "secundaria",
    dificultad: 3,
    grado: "medio",
    titulo: "Torre de tres pisos",
    cajas: [
      { id: "A", x: 0, y: 5, z: 0, w: 2, h: 2, d: 2, vol: 40 },
      { id: "B", x: 0, y: 3, z: 0, w: 2, h: 2, d: 2, vol: "?" },
      { id: "C", x: 0, y: 0, z: 0, w: 2, h: 3, d: 2, vol: 80 }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 2], hasta: [2, 0, 2], valor: 4 },
      { eje: "z", desde: [2, 0, 0], hasta: [2, 0, 2], valor: 5 },
      { eje: "y", desde: [2, 0, 0], hasta: [2, 7, 0], valor: 9 }
    ],
    solucion: 60,
    unidad: "cm³",
    pista: "Calcula el volumen de la torre entera y resta los pisos que conoces.",
    explicacion: "Volumen de la torre = 4 × 9 × 5 = 180 cm³. Volumen de B = 180 − 40 − 80 = 60 cm³."
  },
  {
    id: "vol-sec-08",
    nivel: "secundaria",
    dificultad: 4,
    grado: "medio",
    titulo: "Cuatro baldosas sin medidas de fondo",
    cajas: [
      { id: "A", x: 0, y: 0, z: 3, w: 3, h: 2, d: 2, vol: 30 },
      { id: "B", x: 3, y: 0, z: 3, w: 2, h: 2, d: 2, vol: "?" },
      { id: "C", x: 0, y: 0, z: 0, w: 3, h: 2, d: 3, vol: 60 },
      { id: "D", x: 3, y: 0, z: 0, w: 2, h: 2, d: 3, vol: 36 }
    ],
    cotas: [
      { eje: "y", desde: [5, 0, 0], hasta: [5, 2, 0], valor: 3 },
      { eje: "x", desde: [0, 0, 5], hasta: [5, 0, 5], valor: 8 }
    ],
    solucion: 18,
    unidad: "cm³",
    pista: "Junta C y D: es una fila de 8 cm de largo y 3 cm de alto.",
    explicacion: "Volumen de C + D = 60 + 36 = 96 cm³. Cara de delante de C + D = 8 × 3 = 24 cm² → fondo de atrás = 96 ÷ 24 = 4 cm. Cara lateral de C = 3 × 4 = 12 cm² → largo de C = 60 ÷ 12 = 5 cm → largo de B = 8 − 5 = 3 cm. Cara de delante de A = 5 × 3 = 15 cm² → fondo de delante = 30 ÷ 15 = 2 cm. Volumen de B = 3 × 3 × 2 = 18 cm³."
  },
  {
    id: "vol-sec-09",
    nivel: "secundaria",
    dificultad: 5,
    grado: "dificil",
    titulo: "Cubo con una pieza menos",
    cajas: [
      { id: "A", x: 0, y: 2, z: 3, w: 2, h: 3, d: 2, vol: 18 },
      { id: "C", x: 0, y: 2, z: 0, w: 2, h: 3, d: 3, vol: null },
      { id: "D", x: 2, y: 2, z: 0, w: 3, h: 3, d: 3, vol: 60 },
      { id: "E", x: 0, y: 0, z: 3, w: 2, h: 2, d: 2, vol: 12 },
      { id: "F", x: 2, y: 0, z: 3, w: 3, h: 2, d: 2, vol: 16 },
      { id: "G", x: 0, y: 0, z: 0, w: 2, h: 2, d: 3, vol: null },
      { id: "H", x: 2, y: 0, z: 0, w: 3, h: 2, d: 3, vol: "?" }
    ],
    cotas: [
      { eje: "x", desde: [0, 0, 5], hasta: [2, 0, 5], valor: 3 },
      { eje: "z", desde: [5, 0, 3], hasta: [5, 0, 5], valor: 2 }
    ],
    solucion: 40,
    unidad: "cm³",
    pista: "Empieza por A y E: comparten la base de 3 × 2 cm.",
    explicacion: "Base de A = 3 × 2 = 6 cm² → alto de arriba = 18 ÷ 6 = 3 cm y alto de abajo = 12 ÷ 6 = 2 cm (E). Cara lateral de F = 2 × 2 = 4 cm² → largo de la derecha = 16 ÷ 4 = 4 cm. Cara de delante de D = 4 × 3 = 12 cm² → fondo de atrás = 60 ÷ 12 = 5 cm. Volumen de H = 4 × 2 × 5 = 40 cm³."
  },
  {
    id: "vol-sec-10",
    nivel: "secundaria",
    dificultad: 5,
    grado: "dificil",
    titulo: "Estantería alta",
    cajas: [
      { id: "A", x: 0, y: 2, z: 0, w: 2, h: 3, d: 2, vol: 60 },
      { id: "B", x: 2, y: 2, z: 0, w: 3, h: 3, d: 2, vol: "?" },
      { id: "C", x: 0, y: 0, z: 0, w: 2, h: 2, d: 2, vol: 36 },
      { id: "D", x: 2, y: 0, z: 0, w: 3, h: 2, d: 2, vol: 54 }
    ],
    cotas: [
      { eje: "z", desde: [5, 0, 0], hasta: [5, 0, 2], valor: 3 },
      { eje: "y", desde: [5, 0, 0], hasta: [5, 5, 0], valor: 8 }
    ],
    solucion: 90,
    unidad: "cm³",
    pista: "Junta A y C en una columna de 8 cm de alto: sabrás su base.",
    explicacion: "Volumen de A + C = 60 + 36 = 96 cm³. Base de A + C = 96 ÷ 8 = 12 cm² → largo de la izquierda = 12 ÷ 3 = 4 cm. Alto de A = 60 ÷ (4 × 3) = 5 cm y alto de C = 36 ÷ 12 = 3 cm. Cara lateral de D = 3 × 3 = 9 cm² → largo de D = 54 ÷ 9 = 6 cm. Volumen de B = 6 × 5 × 3 = 90 cm³ (mismo largo que D, mismo alto que A)."
  }
];
