// Imagen para compartir (1200×630) de cada página de seo-games.mjs → public/og/<slug>.jpg
// Uso: node scripts/generar-og.mjs [--todas]   (sin --todas solo crea las que faltan)
// Usa el Chrome instalado (CHROME_PATH si está en otro sitio). JPG: el service worker no precarga .jpg.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GAMES } from './seo-games.mjs';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'og');
const html = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const pagina = (g) => `<!doctype html><meta charset="utf-8"><body style="margin:0;width:1200px;height:630px;box-sizing:border-box;padding:64px 72px;color:#fff;font-family:'Segoe UI',Arial,sans-serif;background:linear-gradient(rgba(10,12,40,.45),rgba(10,12,40,.72)),${g.color};display:flex;flex-direction:column;justify-content:space-between">
<div style="display:flex;align-items:center;gap:44px"><div style="font-size:150px;line-height:1">${g.emoji}</div><div><div style="font-size:${g.h1.length > 24 ? 62 : 78}px;font-weight:800;line-height:1.08">${html(g.h1)}</div><div style="font-size:30px;opacity:.92;margin-top:14px">${html(g.materia)} · ${html(g.nivel)}</div></div></div>
<div style="font-size:33px;line-height:1.4;max-width:1000px">${html(g.desc)}</div>
<div style="display:flex;justify-content:space-between;font-size:34px;font-weight:800"><span>PiKT</span><span>www.pikt.es</span></div></body>`;

const faltan = GAMES.filter(g => process.argv.includes('--todas') || !existsSync(join(OUT, `${g.slug}.jpg`)));
if (!faltan.length) { console.log('No falta ninguna imagen.'); process.exit(0); }
mkdirSync(OUT, { recursive: true });
const perfil = mkdtempSync(join(tmpdir(), 'pikt-og-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--window-size=1200,630', 'about:blank']);
try {
    const ws = await new Promise((ok, mal) => {
        let t = '';
        chrome.stderr.on('data', d => { t += d; const m = t.match(/ws:\/\/127\.0\.0\.1:(\d+)\//); if (m) ok(m[1]); });
        chrome.on('error', mal);
        setTimeout(() => mal(new Error('Chrome no arranca')), 20000).unref();
    });
    const destino = (await (await fetch(`http://127.0.0.1:${ws}/json`)).json()).find(x => x.type === 'page');
    const s = new WebSocket(destino.webSocketDebuggerUrl);
    await new Promise(r => { s.onopen = r; });
    let id = 0; const espera = new Map();
    s.onmessage = e => { const m = JSON.parse(e.data); if (espera.has(m.id)) { const [ok, mal] = espera.get(m.id); espera.delete(m.id); if (m.error) mal(new Error(m.error.message)); else ok(m.result); } };
    const cmd = (method, params = {}) => new Promise((ok, mal) => { espera.set(++id, [ok, mal]); s.send(JSON.stringify({ id, method, params })); });
    await cmd('Page.enable');
    await cmd('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
    const { frameTree } = await cmd('Page.getFrameTree');
    for (const g of faltan) {
        await cmd('Page.setDocumentContent', { frameId: frameTree.frame.id, html: pagina(g) });
        await cmd('Runtime.evaluate', { expression: 'document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,60)))', awaitPromise: true });
        const { data } = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
        mkdirSync(dirname(join(OUT, g.slug)), { recursive: true });
        writeFileSync(join(OUT, `${g.slug}.jpg`), Buffer.from(data, 'base64'));
    }
    console.log(`${faltan.length} imágenes en public/og`);
    s.close();
} finally {
    chrome.kill();
    await new Promise(r => setTimeout(r, 800));
    try { rmSync(perfil, { recursive: true, force: true }); } catch { /* Chrome aún lo tiene abierto */ }
}
