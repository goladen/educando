// «El juego de nuestras vidas»: definición de la ficha que rellena cada amigo.
// Las respuestas cerradas (países, comida, mascota…) salen de listas fijas para
// que el generador de preguntas pueda comparar entre amigos sin líos de
// mayúsculas o sinónimos («EEUU» / «Estados Unidos»).

export const COLECCION = 'nuestra_vida';

export const COMIDAS = [
    'Paella', 'Tortilla de patatas', 'Pizza', 'Hamburguesa', 'Sushi', 'Pasta', 'Lasaña',
    'Croquetas', 'Jamón', 'Cocido', 'Lentejas', 'Gazpacho', 'Salmorejo', 'Pulpo a la gallega',
    'Marisco', 'Pescado frito', 'Chuletón', 'Pollo asado', 'Tacos', 'Burrito', 'Kebab',
    'Ramen', 'Comida china', 'Comida india', 'Ensalada', 'Huevos rotos', 'Migas', 'Fabada',
    'Patatas bravas', 'Chocolate', 'Helado', 'Tarta de queso', 'Churros',
];

export const INTOLERANCIAS = ['Ninguna', 'Lactosa', 'Gluten', 'Frutos secos', 'Marisco', 'Huevo', 'Pescado', 'Fruta'];

export const MASCOTAS = ['Ninguna', 'Perro', 'Gato', 'Peces', 'Pájaro', 'Tortuga', 'Hámster', 'Conejo', 'Caballo'];

// Países por código ISO: el nombre se saca en español con Intl, así se guarda
// siempre el código (comparable) y se muestra bonito.
const CODIGOS_PAIS = ('AF AL DE AD AO AG SA DZ AR AM AU AT AZ BS BD BB BH BE BZ BJ BY BO BA BW BR BN BG BF BI BT CV KH CM CA QA TD CL CN CY CO KM CG KP KR CI CR HR CU DK DM EC EG SV AE ER SK SI ES US EE SZ ET PH FI FJ FR GA GM GE GH GD GR GT GN GQ GW GY HT HN HK HU IN ID IQ IR IE IS IL IT JM JP JO KZ KE KG KI KW LA LS LV LB LR LY LI LT LU MK MG MY MW MV ML MT MA MU MR MX FM MD MC MN ME MZ MM NA NR NP NI NE NG NO NZ OM NL PK PW PS PA PG PY PE PL PT PR GB CF CZ CD DO RW RO RU WS SM LC ST SN RS SC SL SG SY SO LK ZA SD SS SE CH SR TH TW TZ TJ TL TG TO TT TN TM TR TV UA UG UY UZ VU VA VE VN YE DJ ZM ZW').split(' ');

let nombresPais = null;
export function nombrePais(codigo) {
    try {
        if (!nombresPais) nombresPais = new Intl.DisplayNames(['es'], { type: 'region' });
        return nombresPais.of(codigo) || codigo;
    } catch { return codigo; }
}

/** [{codigo, nombre}] ordenado alfabéticamente en español. */
export function listaPaises() {
    return CODIGOS_PAIS
        .map(codigo => ({ codigo, nombre: nombrePais(codigo) }))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/**
 * Campos de la ficha. `cat` = categoría del tablero a la que alimentan.
 * `privado: true` → se muestra el aviso de que se puede dejar en blanco.
 */
export const CAMPOS = [
    { id: 'apodo', cat: 'gustos', tipo: 'texto', emoji: '😎', label: 'Apodo o mote (si tienes)', max: 40 },
    { id: 'cumple', cat: 'fechas', tipo: 'cumple', emoji: '🎂', label: '¿Cuándo es tu cumpleaños?' },
    { id: 'anio', cat: 'fechas', tipo: 'anio', emoji: '📅', label: '¿En qué año naciste?', privado: true },
    { id: 'ciudad', cat: 'familia', tipo: 'texto', emoji: '🏡', label: '¿En qué ciudad o pueblo te criaste?', max: 60 },
    { id: 'padre', cat: 'familia', tipo: 'texto', emoji: '👨', label: '¿Cómo se llama tu padre?', max: 40, privado: true },
    { id: 'madre', cat: 'familia', tipo: 'texto', emoji: '👩', label: '¿Cómo se llama tu madre?', max: 40, privado: true },
    { id: 'hermanos', cat: 'familia', tipo: 'numero', emoji: '👫', label: '¿Cuántos hermanos tienes?', min: 0, maxN: 20 },
    { id: 'nombresHermanos', cat: 'familia', tipo: 'texto', emoji: '📝', label: 'Nombres de tus hermanos (separados por comas)', max: 160, siHermanos: true },
    { id: 'abuelos', cat: 'familia', tipo: 'texto', emoji: '👵', label: 'Nombre de alguno de tus abuelos', max: 80, privado: true },
    { id: 'paises', cat: 'gustos', tipo: 'paises', emoji: '🌍', label: '¿Qué países has visitado?' },
    { id: 'comida', cat: 'gustos', tipo: 'lista', opciones: COMIDAS, otra: true, emoji: '🍕', label: 'Tu comida favorita' },
    { id: 'intolerancia', cat: 'gustos', tipo: 'lista', opciones: INTOLERANCIAS, otra: true, emoji: '🚫', label: '¿Alguna alergia o intolerancia?', privado: true },
    { id: 'mascota', cat: 'gustos', tipo: 'lista', opciones: MASCOTAS, otra: true, emoji: '🐾', label: '¿Qué mascota has tenido?' },
    { id: 'primerTrabajo', cat: 'pasado', tipo: 'texto', emoji: '💼', label: '¿Cuál fue tu primer trabajo?', max: 80 },
    { id: 'primeraPareja', cat: 'pasado', tipo: 'texto', emoji: '💘', label: '¿Cómo se llamaba tu primera pareja?', max: 40, privado: true },
    { id: 'colegio', cat: 'pasado', tipo: 'texto', emoji: '🏫', label: '¿A qué colegio o instituto fuiste?', max: 80 },
    { id: 'mania', cat: 'gustos', tipo: 'texto', emoji: '🙃', label: 'Una manía o costumbre rara tuya', max: 120 },
];

export const MAX_ANECDOTAS = 20;

/** Identificador aleatorio del juego (va en el enlace: no debe poder adivinarse). */
export function generarIdJuego(largo = 12) {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    const bytes = new Uint8Array(largo);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, b => abc[b % abc.length]).join('');
}

export const ID_VALIDO = /^[A-Za-z0-9]{10,30}$/;

/** Limpia los datos antes de guardarlos: fuera vacíos, recorta textos. */
export function limpiarDatos(datos) {
    const out = {};
    for (const c of CAMPOS) {
        let v = datos[c.id];
        if (v === undefined || v === null) continue;
        if (typeof v === 'string') { v = v.trim().slice(0, c.max || 80); if (!v) continue; }
        if (Array.isArray(v)) { v = v.slice(0, 200); if (!v.length) continue; }
        if (c.tipo === 'numero' || c.tipo === 'anio') { v = Number(v); if (!Number.isFinite(v)) continue; }
        if (c.tipo === 'cumple' && !/^\d\d-\d\d$/.test(v)) continue;
        out[c.id] = v;
    }
    return out;
}

/** Cuántos datos ha rellenado (para el panel). */
export const contarDatos = (datos) => Object.keys(datos || {}).length;
