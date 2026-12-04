// Figuras de cubos de Vistas Diédricas (retos clásicos, modos 3D y fichas PDF).
// cubes: [x, y, z] con y=0 el frente. Las vistas se calculan a partir de los cubos (cubos.js, sistema europeo).
export const FIGURAS = [
  // ── FIGURAS DE PRÁCTICA (diseño propio) ──────────────────────────────────
  {
    id: 1, nombre: 'El Escalón', emoji: '🪜', dif: 1,
    desc: 'Escalera de 3 peldaños vista desde el frente',
    cubes: [[0,0,0],[0,0,1],[0,0,2],[1,0,0],[1,0,1],[2,0,0]],
  },
  {
    id: 2, nombre: 'Torre en Esquina', emoji: '🏗️', dif: 1,
    desc: 'Base cuadrada 2×2 con torre en una esquina',
    cubes: [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[0,0,2]],
  },
  {
    id: 3, nombre: 'La Cruz', emoji: '✚', dif: 1,
    desc: 'Cinco cubos en forma de cruz plana',
    cubes: [[1,0,0],[0,1,0],[1,1,0],[2,1,0],[1,2,0]],
  },
  {
    id: 4, nombre: 'El Puente', emoji: '🌉', dif: 2,
    desc: 'Dos pilares y una viga horizontal',
    cubes: [[0,0,0],[2,0,0],[0,0,1],[1,0,1],[2,0,1]],
  },
  {
    id: 5, nombre: 'El Nicho', emoji: '🏛️', dif: 2,
    desc: 'Dos paredes laterales (2 de fondo) con base, abierto al frente',
    cubes: [
      [0,0,0],[0,1,0],[0,0,1],[0,1,1],[0,0,2],[0,1,2],
      [2,0,0],[2,1,0],[2,0,1],[2,1,1],[2,0,2],[2,1,2],
      [1,0,0],[1,1,0],
    ],
  },
  {
    id: 6, nombre: 'La L Grande', emoji: '📐', dif: 2,
    desc: 'Escalera que gira: baja en X y se prolonga en Y con altura',
    cubes: [
      [0,0,0],[0,0,1],[0,0,2],[1,0,0],[1,0,1],[2,0,0],
      [0,1,0],[0,1,1],[0,1,2],[0,2,0],
    ],
  },
  // ── FIGURAS DE LA FICHA PDF (figs 1-8) ───────────────────────────────────
  {
    // PDF fig 1 — symmetric U arch, open at top
    id: 7, nombre: 'PDF·1 Arco U', emoji: '🏟️', dif: 2,
    desc: 'Dos pilares sobre una base — abierto por arriba',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],[0,1,0],[1,1,0],[2,1,0],
      [0,0,1],[2,0,1],[0,1,1],[2,1,1],
      [0,0,2],[2,0,2],[0,1,2],[2,1,2],
    ],
  },
  {
    // PDF fig 2 — closed rectangular frame
    id: 8, nombre: 'PDF·2 El Marco', emoji: '🖼️', dif: 2,
    desc: 'Marco rectangular: base, dos pilares y dintel superior',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],[0,1,0],[1,1,0],[2,1,0],
      [0,0,1],[2,0,1],[0,1,1],[2,1,1],
      [0,0,2],[2,0,2],[0,1,2],[2,1,2],
      [0,0,3],[1,0,3],[2,0,3],[0,1,3],[1,1,3],[2,1,3],
    ],
  },
  {
    // PDF fig 3 — C shape
    id: 9, nombre: 'PDF·3 La C', emoji: '🌙', dif: 2,
    desc: 'Forma de C: barra inferior, pilar izquierdo y barra superior',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],[0,1,0],[1,1,0],[2,1,0],
      [0,0,1],[0,1,1],
      [0,0,2],[1,0,2],[2,0,2],[0,1,2],[1,1,2],[2,1,2],
    ],
  },
  {
    // PDF fig 4 — asymmetric U
    id: 10, nombre: 'PDF·4 U Asimétrica', emoji: '🫙', dif: 2,
    desc: 'Pilar izquierdo más alto que el derecho sobre base común',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],[0,1,0],[1,1,0],[2,1,0],
      [0,0,1],[2,0,1],[0,1,1],[2,1,1],
      [0,0,2],[0,1,2],
    ],
  },
  {
    // PDF fig 5 — stepped pyramid
    id: 11, nombre: 'PDF·5 Pirámide', emoji: '🗻', dif: 2,
    desc: 'Pirámide escalonada 3×2 → 2×2 → 1×2',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],[0,1,0],[1,1,0],[2,1,0],
      [0,0,1],[1,0,1],[0,1,1],[1,1,1],
      [0,0,2],[0,1,2],
    ],
  },
  {
    // PDF fig 6 — L-staircase with diagonal ramp wedges
    id: 12, nombre: 'PDF·6 Escalera L-X', emoji: '↗️', dif: 3,
    desc: 'Escalera en L: sube hacia X y se extiende en Y',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],[2,1,0],[2,2,0],
      [0,0,1],[1,0,1],[2,0,1],[2,1,1],
      [0,0,2],[1,0,2],
    ],
  },
  {
    // PDF fig 7 — L-staircase in Y+X (rotated)
    id: 13, nombre: 'PDF·7 Escalera L-Y', emoji: '↙️', dif: 3,
    desc: 'Escalera en L: sube hacia Y y se extiende en X',
    cubes: [
      [0,0,0],[0,1,0],[0,2,0],[1,2,0],[2,2,0],
      [0,0,1],[0,1,1],[1,2,1],[2,2,1],
      [0,0,2],
    ],
  },
  {
    // PDF fig 8 — corner stepped solid
    id: 14, nombre: 'PDF·8 El Rincón', emoji: '📦', dif: 3,
    desc: 'Sólido escalonado que envuelve la esquina delantera',
    cubes: [
      [0,0,0],[1,0,0],[0,1,0],[0,2,0],[1,2,0],
      [0,0,1],[1,0,1],[0,1,1],
      [0,0,2],
    ],
  },
  // ── NUEVAS FIGURAS (15-20) ────────────────────────────────────────────────
  {
    // fig 15 — base 3×3 con mástil central
    id: 15, nombre: 'La Antena', emoji: '📡', dif: 3,
    desc: 'Base cuadrada 3×3 con mástil central de 3 niveles de altura',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],
      [0,1,0],[1,1,0],[2,1,0],
      [0,2,0],[1,2,0],[2,2,0],
      [1,1,1],[1,1,2],[1,1,3],
    ],
  },
  {
    // fig 16 — cruz plana con pilar central elevado
    id: 16, nombre: 'La Cruz Elevada', emoji: '✝️', dif: 3,
    desc: 'Cruz plana en + con pilar central que sube 2 niveles más',
    cubes: [
      [1,0,0],
      [0,1,0],[1,1,0],[2,1,0],
      [1,2,0],
      [1,1,1],[1,1,2],
    ],
  },
  {
    // fig 17 — canal en U ancho (4 unidades), paredes de 2 niveles
    id: 17, nombre: 'El Canal', emoji: '🌊', dif: 2,
    desc: 'Canal en U: dos paredes altas separadas por base de 2 unidades',
    cubes: [
      [0,0,0],[0,0,1],[0,1,0],[0,1,1],
      [1,0,0],[2,0,0],[1,1,0],[2,1,0],
      [3,0,0],[3,0,1],[3,1,0],[3,1,1],
    ],
  },
  {
    // fig 18 — base en L con torre escalonada en esquina: perfil en escalera diagonal
    id: 18, nombre: 'El Rincón II', emoji: '🔩', dif: 3,
    desc: 'Base en L con torre que sube 3 niveles en la esquina delantera',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],
      [0,1,0],[0,2,0],
      [0,0,1],[0,1,1],
      [0,0,2],
    ],
  },
  {
    // fig 19 — base 3×2 con torre alta (4 niveles) en la esquina derecha
    id: 19, nombre: 'El Pedestal', emoji: '🏺', dif: 3,
    desc: 'Base de 3×2 con torre de 4 niveles en la esquina derecha',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],
      [0,1,0],[1,1,0],[2,1,0],
      [2,0,1],[2,1,1],[2,0,2],[2,1,2],[2,0,3],[2,1,3],
    ],
  },
  {
    // fig 20 — dos torres altas en extremos con base central: como una puerta
    id: 20, nombre: 'La Muralla', emoji: '🏰', dif: 4,
    desc: 'Dos torres de 4 niveles unidas por base — alzado en forma de portal',
    cubes: [
      [0,0,0],[1,0,0],[2,0,0],
      [0,1,0],[1,1,0],[2,1,0],
      [0,0,1],[2,0,1],[0,1,1],[2,1,1],
      [0,0,2],[2,0,2],[0,1,2],[2,1,2],
      [0,0,3],[2,0,3],[0,1,3],[2,1,3],
    ],
  },
];
