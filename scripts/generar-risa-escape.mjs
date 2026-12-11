// Graba la risa de Papá Noel del escape room de Navidad aparte de las frases (suena menos forzada que
// leída dentro de la frase): cada «jo» con su tono y su velocidad, bajando como una carcajada de verdad.
// Graba varias versiones para elegir de oído → public/audio/escape/navidad[/en]/risa_<letra>.mp3
//
//   node scripts/generar-risa-escape.mjs            (español, voz es-ES-AlvaroNeural)
//   node scripts/generar-risa-escape.mjs --idioma=en (inglés, voz en-GB-RyanNeural)
//
// La que se usa en el juego es la de RISA_ELEGIDA en src/escapeHalloween/narracion.js.
// OJO: el servicio de Edge no acepta <break> ni <prosody> dentro del texto (corta la conexión).
import fs from 'node:fs';
import path from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const WSS_ANTIGUO = 'wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=';
const WSS_NUEVO = 'wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1?Ocp-Apim-Subscription-Key=';
const urlOriginal = MsEdgeTTS.getSynthUrl;
if (urlOriginal) MsEdgeTTS.getSynthUrl = async function () { return (await urlOriginal.call(this)).replace(WSS_ANTIGUO, WSS_NUEVO); };

const EN = process.argv.includes('--idioma=en');
const VOZ = EN ? 'en-GB-RyanNeural' : 'es-ES-AlvaroNeural';
const SALIDA = path.resolve('public/audio/escape/navidad', EN ? 'en' : '');
const J = EN ? 'Ho' : 'Jo', j = J.toLowerCase();
// Versiones de texto simple (el servicio no acepta prosodia dentro del texto) y una «d» en tres sílabas sueltas
// (risa_d1, d2, d3), cada una más grave y más lenta: el navegador les quita el silencio y las encadena.
const VERSIONES = {
    a: [[`${J} ${j} ${j}.`, '-5%', '-15%']],
    b: [[`${J}, ${j}, ${j}, ${j}.`, '+10%', '-10%']],
    c: [[EN ? 'Ho-ho-ho!' : '¡Jojojo!', '-10%', '-12%']],
    d: [[EN ? 'Ho!' : '¡Jo!', '-10%', '-4%'], [EN ? 'ho!' : '¡jo!', '-15%', '-12%'], [EN ? 'hooo.' : 'jooo.', '-30%', '-20%']],
};
const sintetizar = async (texto, rate, pitch) => {
    for (let intento = 1; intento <= 4; intento++) {
        try {
            await new Promise(r => setTimeout(r, 1500 * intento));
            const tts = new MsEdgeTTS();
            await tts.setMetadata(VOZ, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
            const { audioStream } = tts.toStream(texto, { rate, pitch });
            const trozos = [];
            for await (const t of audioStream) trozos.push(t);
            tts.close?.();
            const buf = Buffer.concat(trozos);
            if (buf.length < 1500) throw new Error('audio vacío');
            return buf;
        } catch (e) { if (intento === 4) throw e; }
    }
};

async function main() {
    fs.mkdirSync(SALIDA, { recursive: true });
    for (const [id, partes] of Object.entries(VERSIONES)) {
        try {
            const bufs = [];
            for (const [texto, rate, pitch] of partes) bufs.push(await sintetizar(texto, rate, pitch));
            const nombres = bufs.length > 1 ? bufs.map((_, k) => `risa_${id}${k + 1}.mp3`) : [`risa_${id}.mp3`];
            nombres.forEach((n, k) => fs.writeFileSync(path.join(SALIDA, n), bufs[k]));
            console.log(`✅ ${nombres.join(', ')}`);
        } catch (e) { console.error(`✖ risa_${id}: ${e.message}`); }
    }
}
main();
