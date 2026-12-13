// ─── Móvil como mando inalámbrico (WebRTC directo; Firestore solo para conectar) ────
// La pantalla (PC/PDI) crea una sala live_games/{CODIGO} y enseña un QR a /?mando=CODIGO.
// Cada móvil crea su doc live_games/{CODIGO}-{ID} con una oferta WebRTC; la pantalla la contesta.
// A partir de ahí todo va por dos canales de datos P2P por la wifi:
//   · 'giro'  (sin orden ni reenvíos: baja latencia, ~30 mensajes/s)
//   · 'datos' (fiable: preguntas, respuestas, resultados)
// Plan B: si en 8 s no se abre la conexión directa (wifi que aísla los dispositivos, redes
// distintas…), el móvil pasa a mandar por Firestore (más lento, ~3 giros/s) y la pantalla lo marca 🐢.
// No se escriben nombres de alumnos en Firestore (colección abierta): solo números de jugador.
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, collection, query, where, serverTimestamp } from 'firebase/firestore';

const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const codigoAzar = (n) => Array.from({ length: n }, () => ALFABETO[Math.floor(Math.random() * ALFABETO.length)]).join('');
const ESPERA_P2P = 8000;

/** Espera a que termine la recogida de candidatos ICE (o a que pase el tiempo). Sin «trickle»: una sola escritura. */
function esperarICE(pc, ms = 2500) {
    return new Promise((res) => {
        if (pc.iceGatheringState === 'complete') { res(); return; }
        const t = setTimeout(res, ms);
        pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
    });
}
const enviarCanal = (c, msg) => { if (c && c.readyState === 'open') { try { c.send(JSON.stringify(msg)); return true; } catch { /* */ } } return false; };

// ═══════════════════════════ PANTALLA (anfitrión) ═══════════════════════════
/**
 * Crea la sala. cb.onCambio(lista) cada vez que se conecta/desconecta un móvil;
 * cb.onMensaje(j, msg, mando) con lo que manda cada móvil (j = n.º de jugador asignado o −1).
 */
export async function crearSalaMandos(cb = {}) {
    const codigo = 'E' + codigoAzar(4);
    await setDoc(doc(db, 'live_games', codigo), { tipoJuego: 'ESQUI_MANDOS', fase: 'sala', creado: serverTimestamp() });
    const mandos = new Map(); // id → { id, ref, pc, cGiro, cDatos, via, conectado, j, nOut, ... }
    let cerrada = false;
    let orden = []; // ids por orden de llegada
    const notificar = () => cb.onCambio?.(lista());
    const lista = () => orden.map(id => mandos.get(id)).filter(m => m && !m.salio).map(m => ({ id: m.id, via: m.via, conectado: m.conectado, j: m.j }));
    const entrada = (m, msg) => { m.ultimo = Date.now(); cb.onMensaje?.(m.j ?? -1, msg, m); };

    async function aceptar(m, oferta) {
        const pc = new RTCPeerConnection({ iceServers: ICE });
        m.pc = pc;
        pc.ondatachannel = (e) => {
            const c = e.channel;
            if (c.label === 'giro') m.cGiro = c; else m.cDatos = c;
            c.onmessage = (ev) => { try { entrada(m, JSON.parse(ev.data)); } catch { /* */ } };
            c.onopen = () => { if (c.label === 'datos') { m.via = 'p2p'; m.conectado = true; notificar(); cb.onConectado?.(m); } };
            c.onclose = () => { if (c.label === 'datos' && m.via === 'p2p') { m.conectado = false; notificar(); } };
        };
        pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState) && m.via === 'p2p') { m.conectado = false; notificar(); } };
        try {
            await pc.setRemoteDescription({ type: 'offer', sdp: oferta });
            await pc.setLocalDescription(await pc.createAnswer());
            await esperarICE(pc);
            if (!cerrada) await updateDoc(m.ref, { respuesta: pc.localDescription.sdp });
        } catch (e) { console.warn('Mando: no se pudo contestar la oferta', e); }
    }

    const unsub = onSnapshot(query(collection(db, 'live_games'), where('salaMandos', '==', codigo)), (snap) => {
        snap.docChanges().forEach((ch) => {
            const id = ch.doc.id, d = ch.doc.data();
            if (ch.type === 'removed') { const m = mandos.get(id); if (m) { try { m.pc?.close(); } catch { /* */ } mandos.delete(id); orden = orden.filter(x => x !== id); notificar(); } return; }
            let m = mandos.get(id);
            if (!m) { m = { id, ref: ch.doc.ref, via: null, conectado: false, j: null, nOut: 0 }; mandos.set(id, m); orden.push(id); notificar(); }
            if (d.oferta && !m.pc) aceptar(m, d.oferta);
            if (d.via === 'relay' && m.via !== 'p2p' && m.via !== 'relay') { m.via = 'relay'; m.conectado = true; notificar(); cb.onConectado?.(m); }
            if (d.salir && !m.salio) { m.salio = true; m.conectado = false; try { m.pc?.close(); } catch { /* */ } notificar(); }
            if (m.via === 'relay') {
                if (d.giro && d.giro.t !== m.tGiro) { m.tGiro = d.giro.t; entrada(m, { tipo: 'giro', g: d.giro.g, f: d.giro.f }); }
                if (d.msg && d.msg.n !== m.nIn) { m.nIn = d.msg.n; entrada(m, d.msg.m); }
                m.latido = d.latido;
            }
        });
    }, (e) => console.warn('Mando: escucha de la sala', e));
    // mandos por Firestore sin latido en 20 s → desconectados
    const vigia = setInterval(() => {
        let c = false;
        mandos.forEach(m => { if (m.via === 'relay' && m.conectado && m.latido && Date.now() - m.latido > 20000) { m.conectado = false; c = true; } });
        if (c) notificar();
    }, 4000);

    // si se cierra la pestaña de la pantalla, la sala se borra (no quedan documentos huérfanos)
    const alCerrarPagina = () => salaApi.cerrar(true);
    window.addEventListener('pagehide', alCerrarPagina);
    const porJugador = (j) => [...mandos.values()].find(m => m.j === j && m.conectado);
    function enviarA(m, msg) {
        if (!m) return;
        if (m.via === 'p2p' && enviarCanal(m.cDatos, msg)) return;
        m.nOut = (m.nOut || 0) + 1;
        updateDoc(m.ref, { aMovil: { n: m.nOut, m: msg } }).catch(() => {});
    }
    const salaApi = {
        codigo,
        lista,
        /** Fija qué móvil es cada jugador (por orden de los conectados) y se lo dice a cada uno. */
        asignar(colores = []) {
            let j = 0;
            orden.forEach(id => { const m = mandos.get(id); if (m?.conectado && !m.salio) { m.j = j; j++; } else if (m) m.j = null; });
            notificar(); // antes de mandar el «hola» definitivo (la sala de espera manda el provisional al notificar)
            mandos.forEach(m => { if (m.j != null) enviarA(m, { tipo: 'hola', j: m.j, color: colores[m.j] }); });
            return j;
        },
        /** Número provisional (en la sala de espera) para que cada móvil vea su color. */
        numerarProvisional(colores = []) {
            let j = 0;
            orden.forEach(id => { const m = mandos.get(id); if (m?.conectado) { enviarA(m, { tipo: 'hola', j, color: colores[j], provisional: true }); j++; } });
        },
        enviar(j, msg) { enviarA(porJugador(j), msg); },
        enviarTodos(msg) { mandos.forEach(m => { if (m.conectado) enviarA(m, msg); }); },
        setOnMensaje(fn) { cb.onMensaje = fn; },
        setOnCambio(fn) { cb.onCambio = fn; },
        async cerrar(inmediato = false) {
            if (cerrada) return; cerrada = true;
            unsub(); clearInterval(vigia); window.removeEventListener('pagehide', alCerrarPagina);
            mandos.forEach(m => { enviarA(m, { tipo: 'cerrado' }); });
            const borrar = () => {
                mandos.forEach(m => { try { m.pc?.close(); } catch { /* */ } deleteDoc(m.ref).catch(() => {}); });
                deleteDoc(doc(db, 'live_games', codigo)).catch(() => {});
            };
            if (inmediato) borrar(); else setTimeout(borrar, 400); // deja llegar el aviso «cerrado» a los móviles
        },
    };
    return salaApi;
}

// ═══════════════════════════ MÓVIL (mando) ═══════════════════════════════════
/**
 * Conecta el móvil a la sala. cb.onMensaje(msg) con lo que manda la pantalla y
 * cb.onEstado('conectando'|'p2p'|'relay'|'cerrado'|'error', detalle).
 */
export async function conectarMando(codigo, cb = {}) {
    const sala = String(codigo || '').trim().toUpperCase();
    const s = await getDoc(doc(db, 'live_games', sala));
    if (!s.exists() || s.data().tipoJuego !== 'ESQUI_MANDOS') throw new Error('No existe esa sala. Revisa el código de la pantalla.');
    const id = 'M' + codigoAzar(6);
    const ref = doc(db, 'live_games', `${sala}-${id}`);
    let via = 'conectando', ultN = null, nOut = 0, cerrado = false, tRelay = 0, pendienteGiro = null;
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const cGiro = pc.createDataChannel('giro', { ordered: false, maxRetransmits: 0 });
    const cDatos = pc.createDataChannel('datos');
    const recibir = (msg) => { if (msg?.tipo === 'cerrado') { cerrado = true; cb.onEstado?.('cerrado'); } cb.onMensaje?.(msg); };
    cDatos.onmessage = (ev) => { try { recibir(JSON.parse(ev.data)); } catch { /* */ } };
    cDatos.onopen = () => { via = 'p2p'; cb.onEstado?.('p2p'); };
    cDatos.onclose = () => { if (!cerrado && via === 'p2p') { via = 'relay'; updateDoc(ref, { via: 'relay', latido: Date.now() }).catch(() => {}); cb.onEstado?.('relay'); } };
    cb.onEstado?.('conectando');
    await pc.setLocalDescription(await pc.createOffer());
    await esperarICE(pc);
    await setDoc(ref, { salaMandos: sala, oferta: pc.localDescription.sdp, creado: serverTimestamp(), latido: Date.now() });
    const unsub = onSnapshot(ref, (snap) => {
        const d = snap.data();
        if (!d) { if (!cerrado) { cerrado = true; cb.onEstado?.('cerrado'); } return; }
        if (d.respuesta && !pc.currentRemoteDescription) pc.setRemoteDescription({ type: 'answer', sdp: d.respuesta }).catch(() => {});
        if (d.aMovil && d.aMovil.n !== ultN) { ultN = d.aMovil.n; if (via !== 'p2p') recibir(d.aMovil.m); }
    });
    // plan B: sin conexión directa en 8 s → por Firestore
    const tPlanB = setTimeout(() => { if (via !== 'p2p' && !cerrado) { via = 'relay'; updateDoc(ref, { via: 'relay', latido: Date.now() }).catch(() => {}); cb.onEstado?.('relay'); } }, ESPERA_P2P);
    const latido = setInterval(() => { if (via === 'relay' && !cerrado) updateDoc(ref, { latido: Date.now() }).catch(() => {}); }, 5000);
    // por Firestore, el giro se manda como mucho ~3 veces por segundo (el último valor)
    const relayGiro = setInterval(() => {
        if (via !== 'relay' || !pendienteGiro || cerrado) return;
        const g = pendienteGiro; pendienteGiro = null; tRelay = Date.now();
        updateDoc(ref, { giro: { g: g.g, f: g.f, t: tRelay } }).catch(() => {});
    }, 330);
    window.addEventListener('pagehide', () => { if (!cerrado) updateDoc(ref, { salir: true }).catch(() => {}); });
    return {
        get via() { return via; },
        /** Giro normalizado −1…1 y frenar (0/1). */
        enviarGiro(g, f = 0) {
            const msg = { tipo: 'giro', g: Math.round(g * 1000) / 1000, f: f ? 1 : 0 };
            if (via === 'p2p') { enviarCanal(cGiro, msg); return; }
            if (via === 'relay') { if (!pendienteGiro || pendienteGiro.g !== msg.g || pendienteGiro.f !== msg.f) pendienteGiro = msg; }
        },
        enviar(msg) {
            if (via === 'p2p' && enviarCanal(cDatos, msg)) return;
            nOut++; updateDoc(ref, { msg: { n: nOut, m: msg }, latido: Date.now() }).catch(() => {});
        },
        cerrar() {
            cerrado = true; clearTimeout(tPlanB); clearInterval(latido); clearInterval(relayGiro); unsub();
            try { pc.close(); } catch { /* */ }
            updateDoc(ref, { salir: true }).catch(() => {});
        },
    };
}
