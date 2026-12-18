// Centros de fichas imprimibles con su colección de Firestore y cómo abrirlos (BotonFichas).
// Lo usan «Mis fichas guardadas» del Centro PDF y las fichas de los miembros de una comunidad.
// Colecciones de fichas guardadas (si se crea un centro de fichas nuevo, añadirlo aquí)
export const CENTROS_FICHAS = [
    { col: 'fichas_mates', abrir: {}, nombre: 'Matemáticas', emoji: '📐', color: '#7b1fa2' },
    { col: 'fichas_sintaxis', abrir: { materia: 'sintaxis' }, nombre: 'Lengua', emoji: '📖', color: '#c2185b' },
    { col: 'fichas_biologia', abrir: { materia: 'biologia' }, nombre: 'Biología', emoji: '🔬', color: '#2e7d32' },
    { col: 'fichas_geografia', abrir: { materia: 'geografia' }, nombre: 'Geografía', emoji: '🌍', color: '#0277bd' },
    { col: 'fichas_historia', abrir: { materia: 'historia' }, nombre: 'Historia', emoji: '🏛️', color: '#8d6e63' },
    { col: 'fichas_ingles', abrir: { materia: 'ingles' }, nombre: 'Inglés', emoji: '🇬🇧', color: '#1565c0' },
    { col: 'fichas_frances', abrir: { materia: 'frances' }, nombre: 'Francés', emoji: '🇫🇷', color: '#3949ab' },
    { col: 'fichas_musica', abrir: { materia: 'musica' }, nombre: 'Música', emoji: '🎵', color: '#6a1b9a' },
    { col: 'fichas_enigmic', abrir: { app: 'enigmic' }, nombre: 'Enigmic', emoji: '🕵️', color: '#7c3aed' },
    { col: 'fichas_pasatiempos', abrir: { app: 'pasatiempos' }, nombre: 'Pasatiempos', emoji: '🔎', color: '#6d28d9' },
];

export const centroDeColeccion = (col) => CENTROS_FICHAS.find((c) => c.col === col) || null;
