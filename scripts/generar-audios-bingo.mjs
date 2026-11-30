// Graba las voces del Bingo (textos y voces en src/bingo/idiomasBingo.js) en
// public/audio/bingo/<idioma>/. Pide 96 kbps, recorta silencios y guarda mp3 mono
// de 32 kbps con ffmpeg (variable FFMPEG=ruta si no está en el PATH).
//   node scripts/generar-audios-bingo.mjs [--idioma=en] [--force] [--espera=500]
// Se puede cortar y relanzar: salta lo ya grabado. Va despacio a propósito: el
// servicio responde 429 si se le piden muchos seguidos. No admite <break> SSML.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { IDIOMAS_BINGO, todosLosClips } from '../src/bingo/idiomasBingo.js';

const flag = (n, d) => process.argv.find(x => x.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const FORCE = process.argv.includes('--force');
const ESPERA = Number(flag('espera', 500));
const SALIDA = path.resolve('public/audio/bingo');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const dormir = (ms) => new Promise(r => setTimeout(r, ms));
if (spawnSync(FFMPEG, ['-version']).status !== 0) { console.error('No encuentro ffmpeg'); process.exit(1); }

// Mismo cambio de servidor que api/listening-tts.js
const original = MsEdgeTTS.getSynthUrl;
MsEdgeTTS.getSynthUrl = async function () {
    return (await original.call(this)).replace(
        'wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=',
        'wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1?Ocp-Apim-Subscription-Key=');
};
// msedge-tts lanza los errores del WebSocket fuera de la promesa
let suelto = null;
process.on('uncaughtException', e => { suelto = e; });
process.on('unhandledRejection', e => { suelto = e; });

const limite = (p, ms) => new Promise((ok, ko) => {
    const t0 = Date.now();
    const iv = setInterval(() => {
        if (suelto || Date.now() - t0 > ms) { clearInterval(iv); ko(suelto || new Error('tiempo agotado')); }
    }, 100);
    p.then(v => { clearInterval(iv); ok(v); }, e => { clearInterval(iv); ko(e); });
});

let tts = null, vozTts = '';
async function sintetizar(texto, i) {
    suelto = null;
    if (!tts || vozTts !== i.voz) {
        const nuevo = new MsEdgeTTS();
        await limite(nuevo.setMetadata(i.voz, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3), 20000);
        tts = nuevo; vozTts = i.voz;
    }
    const xml = texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&apos;');
    const { audioStream } = tts.toStream(xml, { rate: i.rate });
    const t = [];
    const buf = await limite(new Promise((ok, ko) => {
        audioStream.on('data', d => t.push(d));
        audioStream.on('end', () => ok(Buffer.concat(t)));
        audioStream.on('close', () => ok(Buffer.concat(t)));
        audioStream.on('error', ko);
    }), 25000);
    if (buf.length < 1500) throw new Error('audio vacío');
    return buf;
}

const corte = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03';
function comprimir(buf, destino) {
    const r = spawnSync(FFMPEG, ['-v', 'error', '-i', 'pipe:0', '-af', `${corte},areverse,${corte},areverse`,
        '-ac', '1', '-ar', '24000', '-b:a', '32k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', 'pipe:1'], { input: buf });
    if (r.status !== 0 || r.stdout.length < 400) throw new Error('ffmpeg: ' + r.stderr);
    fs.writeFileSync(destino, r.stdout);
}

const ids = flag('idioma') ? [flag('idioma')] : Object.keys(IDIOMAS_BINGO);
const fallos = [];
for (const id of ids) {
    const lista = todosLosClips(id);
    let hechos = 0, seguidos = 0;
    for (const c of lista) {
        const destino = path.join(SALIDA, `${c.clip}.mp3`);
        if (!FORCE && fs.existsSync(destino)) continue;
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        for (let k = 1; k <= 5; k++) {
            try {
                comprimir(await sintetizar(c.texto, IDIOMAS_BINGO[id]), destino);
                hechos++; seguidos = 0;
                await dormir(ESPERA);
                break;
            } catch (e) {
                tts = null;
                if (k === 5) { fallos.push(`${c.clip}: ${e.message}`); seguidos++; }
                await dormir(/429/.test(e.message) ? 20000 * k : 3000 * k);
            }
        }
        if (seguidos >= 3) break;
    }
    console.log(`${id}: ${hechos} nuevos de ${lista.length}`);
    if (seguidos >= 3) { console.log('Demasiados fallos seguidos: paro. Relánzalo más tarde.'); break; }
}
fallos.forEach(f => console.log('❌ ' + f));
process.exit(fallos.length ? 1 : 0);
