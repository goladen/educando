// ═══════════════════════════════════════════════════════════════════
//  SONIDO NAVIDEÑO del escape room (tema 🎄): se monta encima de crearAudio() (audioTenebroso.js)
//  y cambia la música y algunos efectos; el narrador, los aciertos, los fallos y las campanas son los mismos.
//   · Música en bucle con villancicos tradicionales de dominio público (Jingle Bells, We Wish You a Merry
//     Christmas, Deck the Halls) con campanitas, bajo y cascabeles; en la batalla, el ostinato de
//     «Carol of the Bells» (Leontovych, 1916) más rápido y con timbales.
//   · Puerta abierta = cascabeles + arpegio de campanitas; puerta cerrada = portazo + viento helado.
// ═══════════════════════════════════════════════════════════════════

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

// [nota MIDI (0 = silencio), duración en pulsos]
const CANCIONES = [
    {   // Jingle Bells (estribillo) — do mayor, 4/4
        bpm: 116, compas: 4, anacrusa: 0,
        mel: [
            [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
            [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
            [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
            [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4],
        ],
        bajo: [48, 48, 48, 48, 53, 48, 50, 55, 48, 48, 48, 48, 53, 48, 55, 48],
    },
    {   // We Wish You a Merry Christmas — do mayor, 3/4, con anacrusa
        bpm: 132, compas: 3, anacrusa: 1,
        mel: [
            [67, 1],
            [72, 1], [72, 0.5], [74, 0.5], [72, 0.5], [71, 0.5], [69, 1], [69, 1], [69, 1],
            [74, 1], [74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 1], [67, 1], [67, 1],
            [76, 1], [76, 0.5], [77, 0.5], [76, 0.5], [74, 0.5], [72, 1], [69, 1], [67, 0.5], [67, 0.5],
            [69, 1], [74, 1], [71, 1], [72, 2], [0, 1],
        ],
        bajo: [48, 53, 50, 55, 52, 45, 55, 48],
    },
    {   // Deck the Halls — do mayor, 4/4 (A A B A)
        bpm: 112, compas: 4, anacrusa: 0,
        mel: [
            [79, 1.5], [77, 0.5], [76, 1], [74, 1], [72, 1], [74, 1], [76, 1], [72, 1], [74, 0.5], [76, 0.5], [77, 0.5], [74, 0.5], [76, 1.5], [74, 0.5], [72, 1], [71, 1], [72, 2],
            [79, 1.5], [77, 0.5], [76, 1], [74, 1], [72, 1], [74, 1], [76, 1], [72, 1], [74, 0.5], [76, 0.5], [77, 0.5], [74, 0.5], [76, 1.5], [74, 0.5], [72, 1], [71, 1], [72, 2],
            [74, 1.5], [76, 0.5], [77, 1], [74, 1], [76, 1.5], [77, 0.5], [79, 1], [74, 1], [76, 0.5], [78, 0.5], [79, 1], [81, 0.5], [83, 0.5], [84, 1], [83, 1], [81, 1], [79, 2],
            [79, 1.5], [77, 0.5], [76, 1], [74, 1], [72, 1], [74, 1], [76, 1], [72, 1], [74, 0.5], [76, 0.5], [77, 0.5], [74, 0.5], [76, 1.5], [74, 0.5], [72, 1], [71, 1], [72, 2],
        ],
        bajo: [48, 48, 55, 48, 48, 48, 55, 48, 55, 48, 50, 55, 48, 48, 55, 48],
    },
];
// Batalla: ostinato de «Carol of the Bells» en sol menor con el bajo bajando cada 2 compases
const CAROL = {
    bpm: 168, compas: 3, anacrusa: 0, batalla: true,
    mel: Array.from({ length: 16 }, () => [[82, 1], [81, 0.5], [82, 0.5], [79, 1]]).flat(),
    bajo: [43, 43, 41, 41, 39, 39, 38, 38, 43, 43, 41, 41, 39, 39, 38, 38],
};

/** Pasa una canción a una lista de eventos en pulsos. */
function eventos(c) {
    const ev = [];
    let b = 0;
    for (const [m, d] of c.mel) { if (m) ev.push({ b, tipo: 'mel', m, d }); b += d; }
    const total = b;
    c.bajo.forEach((m, i) => {
        const ini = c.anacrusa + i * c.compas;
        if (ini >= total) return;
        ev.push({ b: ini, tipo: 'bajo', m, d: c.compas * 0.45 });
        if (c.compas === 3) { ev.push({ b: ini + 1, tipo: 'bajo', m: m + 7, d: 0.6, suave: true }); ev.push({ b: ini + 2, tipo: 'bajo', m: m + 7, d: 0.6, suave: true }); }
        else ev.push({ b: ini + 2, tipo: 'bajo', m: m + 7, d: 1.6, suave: true });
        if (c.batalla) ev.push({ b: ini, tipo: 'timbal' });
    });
    for (let k = 0; k < total; k += c.batalla ? 0.5 : 1) ev.push({ b: k, tipo: 'cascabel', fuerte: k % c.compas === 0 });
    ev.sort((x, y) => x.b - y.b);
    return { ev, total };
}

/** Añade el sonido navideño a un objeto de crearAudio() (lo modifica y lo devuelve). */
export function navidizarAudio(a) {
    const base = { narrar: a.narrar, silencio: a.silencio, cerrar: a.cerrar, victoria: a.victoria, portazo: a.portazo };
    const ctx = () => a.desbloquear();
    let fx = null;
    const salida = () => {
        const x = ctx(); if (!x) return null;
        if (!fx) { fx = x.createGain(); fx.gain.value = 0.9; fx.connect(x.destination); }
        return fx;
    };
    const ruidoBuf = (x, dur) => {
        const buf = x.createBuffer(1, Math.max(1, Math.floor(x.sampleRate * dur)), x.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return buf;
    };
    // Campanita (glockenspiel): parciales agudos que se apagan rápido
    const campanita = (x, destino, f, t, vol, dur = 1.1) => {
        [[1, 1], [2.0, 0.28], [3.0, 0.12], [4.2, 0.06]].forEach(([k, v]) => {
            const o = x.createOscillator(), g = x.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(f * k, t);
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur / k ** 0.4);
            o.connect(g).connect(destino); o.start(t); o.stop(t + dur + 0.05);
        });
    };
    // Cascabeles: ráfagas de ruido muy agudo
    const cascabel = (x, destino, t, vol = 0.05, n = 1) => {
        for (let i = 0; i < n; i++) {
            const s = x.createBufferSource(), hp = x.createBiquadFilter(), bp = x.createBiquadFilter(), g = x.createGain();
            const ti = t + i * 0.045 + Math.random() * 0.01;
            hp.type = 'highpass'; hp.frequency.value = 6000; bp.type = 'bandpass'; bp.frequency.value = 8500 + Math.random() * 2500; bp.Q.value = 1.5;
            g.gain.setValueAtTime(0.0001, ti); g.gain.exponentialRampToValueAtTime(vol, ti + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, ti + 0.09);
            s.buffer = ruidoBuf(x, 0.1); s.connect(hp).connect(bp).connect(g).connect(destino); s.start(ti);
        }
    };
    const viento = (x, destino, t, dur = 3.5, vol = 0.12) => {
        const s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain();
        f.type = 'bandpass'; f.Q.value = 4; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1400, t + dur / 2); f.frequency.linearRampToValueAtTime(400, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur / 2); g.gain.linearRampToValueAtTime(0.0001, t + dur);
        s.buffer = ruidoBuf(x, dur); s.connect(f).connect(g).connect(destino); s.start(t);
    };

    // ── Efectos ──
    a.puerta = () => {
        if (!a.activo) return; const x = ctx(), out = salida(); if (!x || !out) return; const t = x.currentTime;
        cascabel(x, out, t, 0.08, 10);
        [84, 88, 91, 96].forEach((m, i) => campanita(x, out, hz(m), t + 0.12 + i * 0.11, 0.09, 1.4));
    };
    a.puertaCerrada = () => {
        base.portazo(0.55);
        setTimeout(() => { if (!a.activo) return; const x = ctx(), out = salida(); if (!x || !out) return; viento(x, out, x.currentTime, 4, 0.14); cascabel(x, out, x.currentTime + 0.6, 0.03, 6); }, 900);
    };
    a.trueno = () => { if (!a.activo) return; const x = ctx(), out = salida(); if (!x || !out) return; viento(x, out, x.currentTime, 3.5, 0.16); };
    a.victoria = () => {
        base.victoria();
        if (!a.activo) return; const x = ctx(), out = salida(); if (!x || !out) return;
        cascabel(x, out, x.currentTime, 0.07, 18);
    };

    // ── Música ──
    let mus = null;
    a.volMusica = 0.5;
    const preparar = (m, x, modo, desde) => {
        const cancion = modo === 'batalla' ? CAROL : CANCIONES[m.siguienteCancion++ % CANCIONES.length];
        const { ev, total } = eventos(cancion);
        Object.assign(m, { cancion, ev, total, i: 0, t0: desde, spb: 60 / cancion.bpm, modo });
    };
    const programar = (m, x, e) => {
        const t = m.t0 + e.b * m.spb, bat = m.cancion.batalla;
        if (e.tipo === 'mel') campanita(x, m.master, hz(e.m), t, bat ? 0.09 : 0.075, bat ? 0.45 : Math.min(1.6, e.d * m.spb * 1.8));
        else if (e.tipo === 'bajo') {
            const o = x.createOscillator(), g = x.createGain();
            o.type = 'triangle'; o.frequency.setValueAtTime(hz(e.m - (bat ? 0 : 12)), t);
            const v = (e.suave ? 0.035 : 0.07) * (bat ? 1.3 : 1), d = e.d * m.spb;
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
            o.connect(g).connect(m.master); o.start(t); o.stop(t + d + 0.05);
        } else if (e.tipo === 'timbal') {
            const o = x.createOscillator(), g = x.createGain();
            o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.35);
            g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
            o.connect(g).connect(m.master); o.start(t); o.stop(t + 0.5);
        } else cascabel(x, m.master, t, e.fuerte ? 0.035 : 0.02, e.fuerte ? 3 : 1);
    };
    a.musica = (activar, modo = 'suspense') => {
        const x = ctx();
        if (!activar) {
            if (!mus) return;
            const m = mus; mus = null; clearInterval(m.reloj);
            try { m.master.gain.setTargetAtTime(0, x.currentTime, 0.4); setTimeout(() => { try { m.master.disconnect(); } catch { /* */ } }, 2500); } catch { /* */ }
            return;
        }
        if (!x) return;
        if (mus) { if (mus.modo !== modo) preparar(mus, x, modo, x.currentTime + 0.15); return; }
        const master = x.createGain(); master.gain.value = 0; master.connect(x.destination);
        master.gain.setTargetAtTime(a.activo ? a.volMusica : 0, x.currentTime, 1);
        const m = { master, siguienteCancion: Math.floor(Math.random() * CANCIONES.length) };
        preparar(m, x, modo, x.currentTime + 0.4);
        m.reloj = setInterval(() => {
            if (mus !== m) return;
            const ahora = x.currentTime;
            while (m.i < m.ev.length && m.t0 + m.ev[m.i].b * m.spb < ahora + 0.3) programar(m, x, m.ev[m.i++]);
            if (m.i >= m.ev.length && ahora > m.t0 + m.total * m.spb - 0.1) preparar(m, x, m.modo, m.t0 + m.total * m.spb + (m.modo === 'batalla' ? 0 : 1.2));
        }, 60);
        mus = m;
    };
    // la música baja mientras habla el narrador
    a.narrar = async (url, opciones) => {
        const x = ctx();
        if (mus && x) mus.master.gain.setTargetAtTime(a.volMusica * 0.3, x.currentTime, 0.2);
        const dur = await base.narrar(url, opciones);
        if (mus && x) {
            const m = mus;
            setTimeout(() => { if (mus === m && a.activo) m.master.gain.setTargetAtTime(a.volMusica, x.currentTime, 0.8); }, ((dur || 0) * 1000) + 200);
        }
        return dur;
    };
    a.silencio = (mudo) => {
        base.silencio(mudo);
        const x = ctx();
        if (mus && x) mus.master.gain.setTargetAtTime(mudo ? 0 : a.volMusica, x.currentTime, 0.3);
    };
    a.cerrar = () => { a.musica(false); base.cerrar(); fx = null; };
    return a;
}
