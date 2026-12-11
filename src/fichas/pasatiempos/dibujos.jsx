// ─────────────────────────────────────────────────────────────────────────────
//  Dibujos propios de «Misterios y pasatiempos» (fichas/motorPasatiempos.jsx):
//  SVG de línea en blanco y negro (se imprimen bien y se pueden colorear).
//  Todos en un viewBox 100×100. <Dibujo id="estrella" /> · <Trama id="rayas" />
// ─────────────────────────────────────────────────────────────────────────────

const T = '#1f2937'; // tinta

const estrellaPts = (cx, cy, R, r, n = 5, giro = -90) => {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
        const a = ((giro + (i * 180) / n) * Math.PI) / 180;
        const rr = i % 2 ? r : R;
        p.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
    }
    return p.join(' ');
};

const copoLineas = (cx, cy, L) => {
    const out = [];
    for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const x = cx + L * Math.cos(a), y = cy + L * Math.sin(a);
        out.push(<line key={`l${k}`} x1={cx} y1={cy} x2={x} y2={y} />);
        const bx = cx + L * 0.6 * Math.cos(a), by = cy + L * 0.6 * Math.sin(a);
        [-1, 1].forEach((s) => {
            const b = a + s * 0.6;
            out.push(<line key={`b${k}${s}`} x1={bx} y1={by} x2={bx + 12 * Math.cos(b)} y2={by + 12 * Math.sin(b)} />);
        });
    }
    return out;
};

// id → { nom, art (artículo), g (contenido SVG) }
export const DIBUJOS = {
    // ── Navidad
    estrella: { nom: 'estrella', art: 'la', g: <polygon points={estrellaPts(50, 54, 44, 19)} /> },
    arbol: { nom: 'árbol', art: 'el', g: <>
        <rect x="43" y="80" width="14" height="14" />
        <polygon points="50,40 90,82 10,82" /><polygon points="50,24 80,60 20,60" /><polygon points="50,10 70,38 30,38" />
        <circle cx="38" cy="70" r="3.5" /><circle cx="62" cy="72" r="3.5" /><circle cx="56" cy="50" r="3.5" /><circle cx="42" cy="48" r="3" />
    </> },
    regalo: { nom: 'regalo', art: 'el', g: <>
        <rect x="18" y="44" width="64" height="46" /><rect x="12" y="30" width="76" height="15" />
        <line x1="50" y1="30" x2="50" y2="90" />
        <ellipse cx="38" cy="22" rx="12" ry="7" transform="rotate(20 38 22)" /><ellipse cx="62" cy="22" rx="12" ry="7" transform="rotate(-20 62 22)" />
        <circle cx="50" cy="27" r="4" />
    </> },
    campana: { nom: 'campana', art: 'la', g: <>
        <circle cx="50" cy="12" r="5" />
        <path d="M50 17 C31 17 27 38 27 54 L17 72 L83 72 L73 54 C73 38 69 17 50 17 Z" />
        <circle cx="50" cy="80" r="8" /><path d="M30 60 L70 60" />
    </> },
    bola: { nom: 'bola', art: 'la', g: <>
        <circle cx="50" cy="58" r="33" /><rect x="41" y="17" width="18" height="10" rx="2" /><circle cx="50" cy="12" r="5" fill="none" />
        <path d="M19 50 L29 44 L39 52 L50 44 L61 52 L71 44 L81 50" /><path d="M18 64 L82 64" />
    </> },
    calcetin: { nom: 'calcetín', art: 'el', g: <>
        <path d="M34 22 L66 22 L66 58 L82 68 C92 76 86 94 70 92 L44 90 C32 88 30 78 34 70 Z" />
        <rect x="30" y="8" width="40" height="16" rx="4" /><path d="M42 44 L58 44 M42 54 L58 54" />
    </> },
    vela: { nom: 'vela', art: 'la', g: <>
        <ellipse cx="50" cy="90" rx="30" ry="6" /><rect x="37" y="40" width="26" height="48" />
        <path d="M50 12 C62 25 59 36 50 38 C41 36 38 25 50 12 Z" /><line x1="50" y1="38" x2="50" y2="42" />
        <path d="M37 50 C42 54 44 58 44 62" fill="none" />
    </> },
    gorro: { nom: 'gorro', art: 'el', g: <>
        <path d="M20 72 C24 42 40 18 68 20 C80 22 86 34 84 46 C74 38 64 44 62 72 Z" />
        <rect x="12" y="68" width="62" height="16" rx="8" /><circle cx="84" cy="50" r="8" />
    </> },
    baston: { nom: 'bastón de caramelo', art: 'el', g: <>
        <path d="M40 92 L40 36 C40 12 74 12 74 36 L74 44" fill="none" strokeWidth="17" />
        <path d="M40 92 L40 36 C40 12 74 12 74 36 L74 44" fill="none" stroke="white" strokeWidth="10" />
        <path d="M34 84 L46 76 M34 66 L46 58 M34 48 L46 40 M44 24 L52 32 M62 20 L60 31 M70 34 L80 30" />
    </> },
    galleta: { nom: 'galleta', art: 'la', g: <>
        <path d="M37 40 L63 40 L84 49 C88 52 86 60 81 60 L65 56 L66 72 L77 88 C79 93 72 96 68 92 L50 76 L32 92 C28 96 21 93 23 88 L34 72 L35 56 L19 60 C14 60 12 52 16 49 Z" />
        <circle cx="50" cy="25" r="15" /><circle cx="45" cy="22" r="1.8" fill={T} /><circle cx="55" cy="22" r="1.8" fill={T} />
        <path d="M44 30 C47 33 53 33 56 30" fill="none" /><circle cx="50" cy="50" r="2.4" fill={T} /><circle cx="50" cy="62" r="2.4" fill={T} />
    </> },
    muneco: { nom: 'muñeco de nieve', art: 'el', g: <>
        <circle cx="50" cy="70" r="24" /><circle cx="50" cy="34" r="16" />
        <rect x="38" y="8" width="24" height="12" /><rect x="32" y="19" width="36" height="4" />
        <circle cx="44" cy="31" r="1.8" fill={T} /><circle cx="56" cy="31" r="1.8" fill={T} /><polygon points="50,36 62,39 50,41" />
        <circle cx="50" cy="62" r="2.4" fill={T} /><circle cx="50" cy="74" r="2.4" fill={T} />
        <path d="M27 60 L10 48 M73 60 L90 48" fill="none" />
    </> },
    copo: { nom: 'copo de nieve', art: 'el', g: <>{copoLineas(50, 50, 42)}<circle cx="50" cy="50" r="6" /></> },
    // ── Invierno
    manopla: { nom: 'manopla', art: 'la', g: <>
        <path d="M30 82 L30 38 C30 16 66 14 66 38 L66 48 L74 40 C82 33 92 44 85 52 L68 72 L68 82 Z" />
        <rect x="26" y="80" width="46" height="13" rx="3" /><path d="M36 60 L60 60" />
    </> },
    gorroLana: { nom: 'gorro de lana', art: 'el', g: <>
        <circle cx="50" cy="20" r="9" /><path d="M16 70 C16 30 84 30 84 70 Z" />
        <rect x="12" y="66" width="76" height="18" rx="6" />
        <path d="M24 66 L24 84 M36 66 L36 84 M50 66 L50 84 M64 66 L64 84 M76 66 L76 84" /><path d="M24 54 L76 54" />
    </> },
    taza: { nom: 'taza', art: 'la', g: <>
        <path d="M72 46 C90 46 90 72 70 72" fill="none" strokeWidth="6" />
        <path d="M18 38 L74 38 L70 84 C69 90 23 90 22 84 Z" />
        <path d="M34 28 C30 22 38 18 34 10 M48 28 C44 22 52 18 48 10 M62 28 C58 22 66 18 62 10" fill="none" />
    </> },
    pino: { nom: 'pino', art: 'el', g: <>
        <rect x="44" y="80" width="12" height="14" /><polygon points="50,6 84,82 16,82" />
        <path d="M50 26 L40 34 M50 26 L60 34 M50 44 L34 56 M50 44 L66 56 M50 62 L28 76 M50 62 L72 76 M50 18 L50 80" fill="none" />
    </> },
    nube: { nom: 'nube', art: 'la', g: <>
        <path d="M24 64 C8 64 8 42 26 42 C26 22 52 18 58 34 C66 22 88 28 82 46 C96 48 94 66 78 66 Z" />
        <circle cx="30" cy="80" r="3" fill={T} /><circle cx="50" cy="86" r="3" fill={T} /><circle cx="70" cy="80" r="3" fill={T} />
    </> },
    bota: { nom: 'bota', art: 'la', g: <>
        <path d="M32 12 L60 12 L60 58 L84 66 C92 69 92 84 86 86 L28 86 Z" />
        <path d="M26 86 L88 86 L88 92 L26 92 Z" /><rect x="28" y="8" width="36" height="12" rx="4" /><path d="M60 40 L48 40 M60 50 L48 50" />
    </> },
    bufanda: { nom: 'bufanda', art: 'la', g: <>
        <path d="M12 28 C38 18 62 38 88 26 L88 44 C62 56 38 36 12 46 Z" />
        <path d="M58 42 L50 84 L66 86 L72 46" /><path d="M50 84 L48 94 M55 85 L54 95 M60 85 L60 95 M66 86 L67 95" />
        <path d="M26 32 L26 44 M40 32 L40 42 M76 32 L76 46" />
    </> },
    paraguas: { nom: 'paraguas', art: 'el', g: <>
        <path d="M50 52 L50 84 C50 94 34 94 34 84" fill="none" />
        <path d="M8 52 C12 18 88 18 92 52 C84 45 76 45 71 52 C64 45 57 45 50 52 C43 45 36 45 29 52 C24 45 15 45 8 52 Z" />
        <line x1="50" y1="12" x2="50" y2="20" />
    </> },
    // ── Animales
    gato: { nom: 'gato', art: 'el', g: <>
        <polygon points="24,44 28,12 48,30" /><polygon points="76,44 72,12 52,30" /><circle cx="50" cy="56" r="30" />
        <ellipse cx="39" cy="50" rx="4" ry="6" fill={T} /><ellipse cx="61" cy="50" rx="4" ry="6" fill={T} />
        <polygon points="46,62 54,62 50,67" fill={T} /><path d="M50 67 C48 73 42 73 40 70 M50 67 C52 73 58 73 60 70" fill="none" />
        <path d="M14 58 L36 63 M14 70 L36 67 M86 58 L64 63 M86 70 L64 67" />
    </> },
    pez: { nom: 'pez', art: 'el', g: <>
        <polygon points="70,50 94,30 94,70" /><ellipse cx="44" cy="50" rx="32" ry="22" />
        <circle cx="28" cy="45" r="4" fill={T} /><path d="M44 30 C52 40 52 60 44 70" fill="none" /><path d="M16 56 C20 58 22 58 24 56" fill="none" />
        <path d="M40 28 L54 14 L62 30" />
    </> },
    pajaro: { nom: 'pájaro', art: 'el', g: <>
        <path d="M40 80 L38 94 M54 80 L56 94" /><ellipse cx="48" cy="60" rx="30" ry="22" />
        <circle cx="70" cy="36" r="15" /><polygon points="84,32 97,37 84,42" /><circle cx="73" cy="33" r="2.5" fill={T} />
        <path d="M30 56 C40 48 56 52 60 64 C48 70 36 68 30 56 Z" /><polygon points="18,58 4,50 6,66" />
    </> },
    caracol: { nom: 'caracol', art: 'el', g: <>
        <path d="M10 80 L84 80 C90 80 90 72 84 70 L26 70 C20 66 18 54 22 46" />
        <path d="M22 46 L14 24 M28 44 L26 22" fill="none" /><circle cx="14" cy="22" r="3" fill={T} /><circle cx="26" cy="20" r="3" fill={T} />
        <circle cx="58" cy="48" r="24" /><path d="M58 48 C62 44 66 50 62 54 C56 60 48 52 50 46 C54 36 70 38 72 50 C74 62 60 72 48 66" fill="none" />
    </> },
    mariposa: { nom: 'mariposa', art: 'la', g: <>
        <ellipse cx="30" cy="34" rx="20" ry="16" transform="rotate(-25 30 34)" /><ellipse cx="70" cy="34" rx="20" ry="16" transform="rotate(25 70 34)" />
        <ellipse cx="34" cy="66" rx="15" ry="12" transform="rotate(25 34 66)" /><ellipse cx="66" cy="66" rx="15" ry="12" transform="rotate(-25 66 66)" />
        <ellipse cx="50" cy="52" rx="5" ry="26" /><path d="M48 28 L40 10 M52 28 L60 10" fill="none" />
        <circle cx="30" cy="34" r="5" /><circle cx="70" cy="34" r="5" />
    </> },
    tortuga: { nom: 'tortuga', art: 'la', g: <>
        <ellipse cx="28" cy="70" rx="7" ry="9" /><ellipse cx="66" cy="70" rx="7" ry="9" /><circle cx="86" cy="56" r="10" />
        <circle cx="89" cy="53" r="2" fill={T} /><polygon points="10,62 2,66 10,68" />
        <path d="M10 66 C10 26 78 26 78 66 Z" /><path d="M30 44 L44 38 L58 44 L58 58 L44 62 L30 58 Z M10 62 L30 58 M58 58 L78 62 M44 38 L44 30" fill="none" />
    </> },
    buho: { nom: 'búho', art: 'el', g: <>
        <polygon points="22,30 26,8 40,22" /><polygon points="78,30 74,8 60,22" /><ellipse cx="50" cy="56" rx="32" ry="38" />
        <circle cx="36" cy="40" r="13" /><circle cx="64" cy="40" r="13" /><circle cx="36" cy="40" r="5" fill={T} /><circle cx="64" cy="40" r="5" fill={T} />
        <polygon points="45,52 55,52 50,62" /><path d="M30 70 L36 64 L42 70 L48 64 L54 70 L60 64 L66 70 M34 80 L40 74 L46 80 L52 74 L58 80 L64 74" fill="none" />
    </> },
    conejo: { nom: 'conejo', art: 'el', g: <>
        <ellipse cx="38" cy="26" rx="8" ry="22" /><ellipse cx="62" cy="26" rx="8" ry="22" /><circle cx="50" cy="62" r="26" />
        <circle cx="41" cy="56" r="3" fill={T} /><circle cx="59" cy="56" r="3" fill={T} /><ellipse cx="50" cy="66" rx="4" ry="3" fill={T} />
        <path d="M50 69 L50 75 M30 66 L14 62 M30 72 L14 74 M70 66 L86 62 M70 72 L86 74" />
    </> },
    abeja: { nom: 'abeja', art: 'la', g: <>
        <ellipse cx="46" cy="26" rx="14" ry="18" transform="rotate(-20 46 26)" /><ellipse cx="66" cy="28" rx="12" ry="16" transform="rotate(20 66 28)" />
        <ellipse cx="56" cy="60" rx="32" ry="22" /><path d="M48 39 C42 50 42 70 48 81 M62 39 C56 50 56 70 62 81 M75 44 C70 52 70 68 75 76" fill="none" strokeWidth="5" />
        <circle cx="20" cy="56" r="12" /><circle cx="16" cy="53" r="2.4" fill={T} /><polygon points="88,60 98,58 88,64" fill={T} />
    </> },
    // ── El cole
    lapiz: { nom: 'lápiz', art: 'el', g: <g transform="rotate(-35 50 50)">
        <rect x="8" y="40" width="12" height="20" rx="3" /><rect x="20" y="40" width="54" height="20" /><polygon points="74,40 94,50 74,60" />
        <polygon points="88,47 94,50 88,53" fill={T} /><path d="M20 50 L74 50" />
    </g> },
    libro: { nom: 'libro', art: 'el', g: <>
        <path d="M50 26 C36 16 20 16 8 22 L8 80 C20 74 36 74 50 84 Z" /><path d="M50 26 C64 16 80 16 92 22 L92 80 C80 74 64 74 50 84 Z" />
        <path d="M16 36 C26 32 36 32 42 36 M16 48 C26 44 36 44 42 48 M16 60 C26 56 36 56 42 60 M58 36 C64 32 74 32 84 36 M58 48 C64 44 74 44 84 48 M58 60 C64 56 74 56 84 60" fill="none" />
    </> },
    mochila: { nom: 'mochila', art: 'la', g: <>
        <path d="M36 20 C36 6 64 6 64 20" fill="none" strokeWidth="5" /><rect x="20" y="18" width="60" height="74" rx="14" />
        <path d="M20 46 C34 54 66 54 80 46" fill="none" /><rect x="32" y="62" width="36" height="22" rx="5" /><line x1="32" y1="70" x2="68" y2="70" />
    </> },
    manzana: { nom: 'manzana', art: 'la', g: <>
        <path d="M50 30 C50 20 52 14 56 8" fill="none" /><path d="M54 20 C62 8 78 10 80 16 C72 24 60 24 54 20 Z" />
        <path d="M50 30 C30 18 10 34 14 58 C18 82 38 96 50 86 C62 96 82 82 86 58 C90 34 70 18 50 30 Z" /><path d="M26 46 C24 52 24 58 26 64" fill="none" />
    </> },
    reloj: { nom: 'reloj', art: 'el', g: <>
        <circle cx="24" cy="20" r="10" /><circle cx="76" cy="20" r="10" /><path d="M28 86 L22 94 M72 86 L78 94" />
        <circle cx="50" cy="56" r="34" /><circle cx="50" cy="56" r="3" fill={T} /><path d="M50 56 L50 34 M50 56 L66 64" />
        <path d="M50 24 L50 28 M50 84 L50 88 M18 56 L22 56 M78 56 L82 56" />
    </> },
    goma: { nom: 'goma', art: 'la', g: <>
        <polygon points="14,62 52,30 88,44 50,76" /><polygon points="14,62 50,76 50,88 14,74" /><polygon points="50,76 88,44 88,56 50,88" />
        <path d="M33 46 L69 60" fill="none" />
    </> },
    regla: { nom: 'regla', art: 'la', g: <g transform="rotate(-30 50 50)">
        <rect x="4" y="36" width="92" height="26" rx="2" />
        {[12, 20, 28, 36, 44, 52, 60, 68, 76, 84].map((x, i) => <line key={x} x1={x} y1="36" x2={x} y2={i % 2 ? 44 : 50} />)}
    </g> },
    balon: { nom: 'balón', art: 'el', g: <>
        <circle cx="50" cy="50" r="40" /><polygon points="50,36 63,46 58,62 42,62 37,46" fill={T} />
        <path d="M50 36 L50 12 M63 46 L86 38 M58 62 L72 82 M42 62 L28 82 M37 46 L14 38" fill="none" />
    </> },
    globo: { nom: 'globo', art: 'el', g: <>
        <path d="M50 74 C46 82 56 86 50 96" fill="none" /><ellipse cx="50" cy="40" rx="28" ry="34" /><polygon points="46,76 54,76 50,70" />
        <path d="M36 24 C32 30 32 38 34 44" fill="none" />
    </> },
};

export const nombreDe = (id) => DIBUJOS[id]?.nom || id;
export const conArticulo = (id) => (DIBUJOS[id] ? `${DIBUJOS[id].art} ${DIBUJOS[id].nom}` : id);

// Un dibujo. size: lado (cualquier unidad CSS). flip: espejo horizontal. sombra: silueta negra.
export function Dibujo({ id, size = '2.5em', flip = false, sombra = false, style }) {
    const d = DIBUJOS[id];
    if (!d) return null;
    return (
        <svg viewBox="0 0 100 100" style={{ width: size, height: size, display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}>
            <g fill={sombra ? T : 'white'} stroke={T} strokeWidth={sombra ? 6 : 3.5} strokeLinejoin="round" strokeLinecap="round"
                transform={flip ? 'translate(100 0) scale(-1 1)' : undefined}>{d.g}</g>
        </svg>
    );
}

// El mismo dibujo dentro de otro <svg> (x, y, lado en unidades del padre)
export function DibujoSvg({ id, x, y, s }) {
    const d = DIBUJOS[id];
    if (!d) return null;
    return (
        <svg x={x} y={y} width={s} height={s} viewBox="0 0 100 100">
            <g fill="white" stroke={T} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">{d.g}</g>
        </svg>
    );
}

// ── Tramas (dibujo del papel, de la tela…) para las pistas de los casos
export const TRAMAS = {
    rayas: { nom: 'rayas' }, puntos: { nom: 'puntos' }, cuadros: { nom: 'cuadros' },
    ondas: { nom: 'ondas' }, estrellas: { nom: 'estrellas' }, liso: { nom: 'liso' }, zigzag: { nom: 'zigzag' },
};

const contenidoTrama = (id) => {
    switch (id) {
        case 'rayas': return [20, 35, 50, 65, 80].map((y) => <line key={y} x1="8" y1={y} x2="92" y2={y} />);
        case 'puntos': return [25, 50, 75].flatMap((y) => [25, 50, 75].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill={T} />));
        case 'cuadros': return <>{[35, 65].map((v) => <line key={`v${v}`} x1={v} y1="8" x2={v} y2="92" />)}{[35, 65].map((v) => <line key={`h${v}`} x1="8" y1={v} x2="92" y2={v} />)}</>;
        case 'ondas': return [28, 52, 76].map((y) => <path key={y} d={`M8 ${y} C20 ${y - 10} 30 ${y + 10} 42 ${y} C54 ${y - 10} 64 ${y + 10} 76 ${y} C84 ${y - 7} 88 ${y - 2} 92 ${y}`} fill="none" />);
        case 'estrellas': return [[28, 30], [70, 32], [48, 68]].map(([x, y]) => <polygon key={x} points={estrellaPts(x, y, 14, 6)} fill={T} />);
        case 'zigzag': return [30, 60].map((y) => <path key={y} d={`M8 ${y} L22 ${y - 12} L36 ${y} L50 ${y - 12} L64 ${y} L78 ${y - 12} L92 ${y}`} fill="none" />);
        default: return null;
    }
};

export function Trama({ id, size = '1.6em', style }) {
    return (
        <svg viewBox="0 0 100 100" style={{ width: size, height: size, display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}>
            <rect x="4" y="4" width="92" height="92" rx="12" fill="white" stroke={T} strokeWidth="5" />
            <g stroke={T} strokeWidth="5" strokeLinecap="round">{contenidoTrama(id)}</g>
        </svg>
    );
}
