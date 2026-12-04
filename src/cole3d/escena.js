// Escena de la clase conjunta: cada alumno se levanta, dice su diálogo (y enseña su objeto) y se sienta.
// Las voces se generan con Kokoro EN EL NAVEGADOR (utils/kokoroTTS.js): así el audio sale por la pestaña y se
// graba en el estudio. Para idiomas sin voz Kokoro (alemán, catalán) se usa la voz del sistema, que no se graba.
import { generarKokoro } from '../utils/kokoroTTS';

export const IDIOMAS_ESCENA = {
    es: { nombre: 'Español', bandera: '🇪🇸', lang: 'es-ES' }, en: { nombre: 'English', bandera: '🇬🇧', lang: 'en-GB' },
    fr: { nombre: 'Français', bandera: '🇫🇷', lang: 'fr-FR' }, it: { nombre: 'Italiano', bandera: '🇮🇹', lang: 'it-IT' },
    pt: { nombre: 'Português', bandera: '🇵🇹', lang: 'pt-PT' }, de: { nombre: 'Deutsch', bandera: '🇩🇪', lang: 'de-DE' },
    ca: { nombre: 'Català', bandera: '🏴', lang: 'ca-ES' },
};
const KOKORO = {
    en: { chica: ['bf_emma', 'af_heart', 'bf_isabella', 'af_bella'], chico: ['bm_george', 'am_michael', 'bm_fable', 'am_fenrir'] },
    es: { chica: ['ef_dora'], chico: ['em_alex'] }, fr: { chica: ['ff_siwis'], chico: ['ff_siwis'] },
    it: { chica: ['if_sara'], chico: ['im_nicola'] }, pt: { chica: ['pf_dora'], chico: ['pm_alex'] },
};
export const seGraba = idioma => !!KOKORO[idioma];
/** Voz Kokoro para un personaje (o null si ese idioma no tiene). Varía según el alumno. */
export function vozPara(idioma, sexo, n = 0) {
    const v = KOKORO[idioma]?.[sexo === 'chico' ? 'chico' : 'chica']; return v ? 'kokoro:' + v[Math.abs(n) % v.length] : null;
}

const espera = ms => new Promise(r => setTimeout(r, ms));
const audios = new Map(); // `${voz}|${texto}` → URL del mp3 (se reutiliza entre reproducciones)

let vocesRotas = false; // si Kokoro no responde, en esta sesión ya no se vuelve a intentar

/** Espera a `fn(avisar)`; si pasan `ms` sin que llame a avisar() (sin progreso), falla. `corte.saltar()` la abandona (→ null). */
function vigilar(fn, ms, corte) {
    return new Promise((res, rej) => {
        let t = 0;
        const avisar = () => { clearTimeout(t); t = setTimeout(() => rej(new Error('Las voces no responden.')), ms); };
        corte.alSaltar = () => { clearTimeout(t); res(null); };
        avisar();
        fn(avisar).then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); });
    });
}

/**
 * pasos = [{ actor (id de persona), nombre, sexo, lineas: [{ texto, idioma }], objeto (id) | null }]
 * Genera las voces que falten. onProgreso(hechas, total, mensaje). `corte` = {} (corte.alSaltar() la abandona).
 * Devuelve true si están todas; false si se ha saltado. Lanza Error si Kokoro no funciona en este navegador.
 */
export async function prepararVoces(pasos, onProgreso, corte = {}) {
    if (vocesRotas) throw new Error('Las voces no funcionan en este navegador.');
    const faltan = [];
    pasos.forEach((p, i) => p.lineas.forEach(l => {
        const voz = vozPara(l.idioma, p.sexo, p.actor === 'profe' ? 1 : i); if (voz && !audios.has(`${voz}|${l.texto}`)) faltan.push({ voz, l });
    }));
    for (let k = 0; k < faltan.length; k++) {
        if (corte.saltar) return false;
        const { voz, l } = faltan[k];
        onProgreso?.(k, faltan.length, 'Preparando las voces…');
        let r;
        try {
            r = await vigilar(avisar => generarKokoro({ texto: l.texto, idioma: l.idioma, voz, velocidad: '+0%' }, m => {
                avisar();
                // la primera vez se descarga el modelo (~325 MB): se enseña el porcentaje
                if (m.fase === 'modelo' && m.total) onProgreso?.(k, faltan.length, `Descargando las voces (solo la primera vez): ${Math.round(m.hecho / m.total * 100)} %`);
                else if (m.fase === 'voz' || m.fase === 'mp3') onProgreso?.(k, faltan.length, 'Generando voces…');
            }), 60000, corte);
        } catch (e) { vocesRotas = true; throw e; }
        if (r === null) return false; // «Empezar ya»
        audios.set(`${voz}|${l.texto}`, URL.createObjectURL(r.mp3));
    }
    onProgreso?.(faltan.length, faltan.length, '');
    return true;
}

function sonar(url, parada) {
    return new Promise(res => {
        const a = new Audio(url); parada.audio = a;
        a.onended = a.onerror = () => res(); a.play().catch(() => res());
    });
}
function decir(texto, lang, parada) { // voz del sistema (no se graba)
    return new Promise(res => {
        const s = window.speechSynthesis; if (!s) { setTimeout(res, 600 + texto.length * 60); return; }
        const u = new SpeechSynthesisUtterance(texto); u.lang = lang; u.onend = u.onerror = () => res();
        parada.voz = true; s.speak(u);
        setTimeout(res, 2500 + texto.length * 110); // por si el navegador no avisa del final
    });
}

/**
 * Reproduce la escena. `motor` = el de la clase; `alSubtitulo({ nombre, texto } | null)`.
 * Devuelve { promesa, parar() }.
 */
export function reproducirEscena(pasos, motor, alSubtitulo) {
    const parada = { si: false, audio: null, voz: false };
    const parar = () => { parada.si = true; parada.audio?.pause(); if (parada.voz) window.speechSynthesis?.cancel(); };
    const promesa = (async () => {
        motor.verProfe(true);
        try {
            for (let i = 0; i < pasos.length && !parada.si; i++) {
                const p = pasos[i], esProfe = p.actor === 'profe';
                motor.planoPersona(p.actor); await espera(1000);
                if (!esProfe) { motor.postura(p.actor, { sentado: false }); await espera(900); }
                for (const l of p.lineas) {
                    if (parada.si) break;
                    alSubtitulo({ nombre: p.nombre, texto: l.texto }); motor.hablando(p.actor, true);
                    const voz = vozPara(l.idioma, p.sexo, esProfe ? 1 : i), url = voz && audios.get(`${voz}|${l.texto}`);
                    if (url) await sonar(url, parada); else await decir(l.texto, IDIOMAS_ESCENA[l.idioma]?.lang || 'es-ES', parada);
                    motor.hablando(p.actor, false); await espera(350);
                }
                if (p.objeto && !parada.si) { alSubtitulo(null); motor.tocarObjeto(p.objeto); await espera(2200); }
                alSubtitulo(null);
                if (!esProfe) { motor.postura(p.actor, { sentado: true }); await espera(700); }
            }
        } finally {
            pasos.forEach(p => motor.hablando(p.actor, false)); alSubtitulo(null); motor.verProfe(false);
        }
    })();
    return { promesa, parar };
}
