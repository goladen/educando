// Enlaces que se pueden ver en la pizarra digital de la clase 3D (un <iframe>).
// Muchas webs no se dejan mostrar dentro de otra; estas sí, con su enlace «para insertar».

/**
 * Convierte el enlace que pega el profe en el de insertar. Devuelve { url, tipo, nombre } o { error }.
 * Canva: canva.com/design/<ID>/…/view|edit|watch → canva.com/design/<ID>/view?embed
 */
export function enlaceParaPantalla(texto) {
    const t = String(texto || '').trim();
    // si pega el código <iframe …> de «Insertar», se saca el src
    const src = t.match(/src=["']([^"']+)["']/i)?.[1] || t;
    let u;
    try { u = new URL(/^https?:\/\//i.test(src) ? src : `https://${src}`); } catch { return { error: 'Eso no parece un enlace. Cópialo entero, empezando por https://' }; }
    if (u.protocol !== 'https:') return { error: 'El enlace tiene que empezar por https://' };
    const h = u.hostname.replace(/^www\./, '');

    if (h === 'canva.link' || h === 'canva.me') return { error: 'Ese es un enlace corto de Canva y no se puede insertar. En Canva: Compartir → «Ver solo» (o Más → Insertar) y copia el enlace largo, el que tiene /design/.' };
    if (h.endsWith('canva.com')) {
        const id = u.pathname.match(/\/design\/([A-Za-z0-9_-]+)/)?.[1];
        if (!id) return { error: 'En Canva, copia el enlace de la presentación (el que tiene /design/…): Compartir → Más → Insertar.' };
        return { url: `https://www.canva.com/design/${id}/view?embed`, tipo: 'canva', nombre: 'Canva' };
    }
    const esYoutube = /(^|\.)youtube\.[a-z.]+$/.test(h) || h === 'youtu.be';
    const yt = h === 'youtu.be' ? u.pathname.slice(1) : esYoutube ? (u.searchParams.get('v') || u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]) : null;
    if (esYoutube && !yt) return { error: 'La portada de YouTube no se deja mostrar dentro de otra web: abre el vídeo que quieras y copia SU enlace (el que tiene «watch?v=…» o «youtu.be/…»).' };
    if (yt) return { url: `https://www.youtube.com/embed/${yt}?rel=0`, tipo: 'youtube', nombre: 'YouTube' };
    const gs = h === 'docs.google.com' && u.pathname.match(/\/presentation\/d\/(e\/)?([\w-]+)/);
    if (gs) return { url: `https://docs.google.com/presentation/d/${gs[1] || ''}${gs[2]}/embed?start=false&loop=false`, tipo: 'slides', nombre: 'Google Slides' };
    if (h.endsWith('genial.ly') || h.endsWith('genially.com')) return { url: u.href, tipo: 'genially', nombre: 'Genially' };
    if (h.endsWith('pikt.es') || u.origin === window.location.origin) return { url: u.pathname + u.search, tipo: 'pikt', nombre: 'Pikt' };
    return { url: u.href, tipo: 'otra', nombre: h, aviso: 'Si se queda en blanco, esa web no se deja mostrar dentro de otra: usa su opción «Insertar» o ábrela en otra pestaña.' };
}
