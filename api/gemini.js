// Serverless function — Vercel
// Proxy de IA con el formato de respuesta de Gemini ({ candidates[0].content.parts[0].text }).
// Las claves (GEMINI_API_KEY, NVIDIA_API_KEY) viven SOLO aquí.
//
// 2026-12-02:
// - Solo se acepta desde pikt.es, localhost y previsualizaciones de Vercel (antes cualquier web
//   podía usar la clave a través de este endpoint) y con un tamaño máximo.
// - Gemini primero; si falla (p. ej. cuenta sin facturación), las peticiones SOLO DE TEXTO van a
//   NVIDIA (los mismos modelos que api/ia-recurso.js). Con imagen hace falta Gemini.
// - Respuestas largas (mini-apps): se envían las cabeceras al momento y un espacio cada pocos
//   segundos hasta el JSON final, para no chocar con el límite de 100 s de Cloudflare.
//   Por eso los errores pueden llegar con estado 200 y { error } (src/geminiProxy.js lo comprueba).
import { MODELOS, opcionesModelo } from './_ia-modelos.js';

const MAX_BYTES = 6_000_000;            // con imagen en base64
const PLAZO_TOTAL_MS = 280_000;         // vercel.json: maxDuration 300
const TIMEOUT_GEMINI_MS = 60_000;
const TIMEOUT_INICIO_NVIDIA_MS = 60_000;
const TIMEOUT_SILENCIO_MS = 40_000;
const LATIDO_MS = 8_000;

const ORIGENES = [/^https:\/\/(www\.)?pikt\.es$/i, /^http:\/\/localhost(:\d+)?$/i, /^http:\/\/127\.0\.0\.1(:\d+)?$/i, /^https:\/\/[a-z0-9-]+\.vercel\.app$/i];
const origenValido = (o) => !!o && ORIGENES.some(r => r.test(o));
function origenDe(req) {
    const o = req.headers.origin;
    if (o) return o;
    try { return new URL(req.headers.referer || '').origin; } catch { return ''; }
}

const tieneImagen = (contents) => (contents || []).some(c => (c.parts || []).some(p => p.inline_data || p.inlineData || p.file_data || p.fileData));
const aMensajes = (contents, generationConfig) => {
    const mensajes = (contents || []).map(c => ({
        role: c.role === 'model' ? 'assistant' : 'user',
        content: (c.parts || []).map(p => p.text || '').join('\n'),
    })).filter(m => m.content);
    if (generationConfig?.responseMimeType === 'application/json') {
        mensajes.unshift({ role: 'system', content: 'Responde SOLO con JSON válido, sin texto antes ni después y sin bloques de código.' });
    }
    return mensajes;
};
const limpiarTexto = (t) => String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
const formatoGemini = (texto, modelo) => ({ candidates: [{ content: { role: 'model', parts: [{ text: texto }] } }], modelo });

async function llamarGemini(model, contents, generationConfig) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw Object.assign(new Error('GEMINI_API_KEY no configurada'), { sinGemini: true });
    const body = { contents };
    if (generationConfig) body.generationConfig = generationConfig;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_GEMINI_MS),
    });
    const data = await r.json().catch(() => ({}));
    const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!r.ok || !texto) throw new Error(data?.error?.message || `Gemini HTTP ${r.status}`);
    return data;
}

/** Un modelo de NVIDIA con streaming (para medir silencios); devuelve el texto completo. */
async function llamarNvidia(modelo, mensajes, generationConfig) {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) throw new Error('NVIDIA_API_KEY no configurada');
    const ctrl = new AbortController();
    let timer = setTimeout(() => ctrl.abort(), TIMEOUT_INICIO_NVIDIA_MS);
    try {
        const r = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream', Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({
                model: modelo, messages: mensajes, stream: true,
                temperature: generationConfig?.temperature ?? 0.6,
                max_tokens: Math.min(Number(generationConfig?.maxOutputTokens) || 8192, 32768),
                ...opcionesModelo(modelo),
            }),
            signal: ctrl.signal,
        });
        if (!r.ok) {
            const data = await r.json().catch(() => ({}));
            let motivo = data.detail || data.error?.message || data.error || `HTTP ${r.status}`;
            throw new Error(typeof motivo === 'string' ? motivo : JSON.stringify(motivo));
        }
        const reader = r.body.getReader(), dec = new TextDecoder();
        let texto = '', buffer = '';
        for (;;) {
            clearTimeout(timer);
            timer = setTimeout(() => ctrl.abort(), TIMEOUT_SILENCIO_MS);
            const { done, value } = await reader.read();
            if (done) break;
            buffer += dec.decode(value, { stream: true });
            const lineas = buffer.split('\n');
            buffer = lineas.pop();
            for (const l of lineas) {
                const payload = l.trim().replace(/^data:\s*/, '');
                if (!payload || payload === '[DONE]') continue;
                try { texto += JSON.parse(payload).choices?.[0]?.delta?.content || ''; } catch { /* trozo incompleto */ }
            }
        }
        texto = limpiarTexto(texto);
        if (!texto) throw new Error('respuesta vacía');
        return texto;
    } catch (e) {
        throw e.name === 'AbortError' ? new Error('tiempo agotado') : e;
    } finally { clearTimeout(timer); }
}

export default async function handler(req, res) {
    const origen = origenDe(req);
    if (origenValido(origen)) {
        res.setHeader('Access-Control-Allow-Origin', origen);
        res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!origenValido(origen)) return res.status(403).json({ error: 'Origen no permitido.' });

    const { model = 'gemini-2.0-flash', contents, generationConfig } = req.body || {};
    if (!Array.isArray(contents) || !contents.length) return res.status(400).json({ error: 'Missing contents' });
    if (!/^gemini-[a-z0-9.\-]+$/i.test(String(model))) return res.status(400).json({ error: 'Modelo no permitido.' });
    if (JSON.stringify(req.body).length > MAX_BYTES) return res.status(413).json({ error: 'Petición demasiado grande.' });

    // 1) Gemini (rápido; también es el único que entiende imágenes)
    let errGemini;
    try { return res.status(200).json(await llamarGemini(model, contents, generationConfig)); }
    catch (e) { errGemini = e; console.warn('gemini:', e.message); }
    if (tieneImagen(contents)) return res.status(502).json({ error: `La IA con imágenes necesita Gemini y ahora no está disponible (${errGemini.message}).` });

    // 2) NVIDIA: cabeceras ya y latidos hasta el JSON final
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    res.write(' ');
    const latido = setInterval(() => { try { res.write(' '); } catch { /* cerrado */ } }, LATIDO_MS);
    const mensajes = aMensajes(contents, generationConfig);
    const inicio = Date.now();
    let ultimo = errGemini?.message || '';
    try {
        for (const modelo of MODELOS.filter(m => !m.startsWith('gemini:'))) {
            if (Date.now() - inicio > PLAZO_TOTAL_MS - TIMEOUT_INICIO_NVIDIA_MS) break;
            try {
                const texto = await llamarNvidia(modelo, mensajes, generationConfig);
                return res.end(JSON.stringify(formatoGemini(texto, modelo)));
            } catch (e) {
                ultimo = `${modelo}: ${e.message}`;
                console.warn('gemini→nvidia', ultimo);
                if (e.message === 'tiempo agotado') break; // otro modelo tardaría lo mismo
            }
        }
        return res.end(JSON.stringify({ error: `La IA no ha podido responder (${ultimo}).` }));
    } finally {
        clearInterval(latido);
    }
}
