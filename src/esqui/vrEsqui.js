// ─── Gafas de realidad virtual (Meta Quest) en el Slalom 3D: solo con 1 esquiador ───
// Lo usan los dos motores (pista PiKT y estaciones reales). Reutiliza src/utils/vrJuegos.js.
// La cámara del esquiador se mete en una «plataforma» (dolly) que le sigue con el horizonte recto;
// el HTML no se ve dentro de las gafas, así que el marcador y la pregunta son lienzos 2D pegados a la plataforma.
// Mandos: joystick = girar (hacia delante = agacharse, hacia atrás = frenar) · gatillo dcho. = agacharse ·
// gatillo izdo. o agarre = frenar · B / Y = cambiar de vista · con pregunta: A B X Y = respuestas 1-4.
import * as THREE from 'three';
import { soportaVR, entrarVR, salirVR, panelVR, cajaR, textoEnLineas, crearLectorMandosXR, vinetaConfort } from '../utils/vrJuegos';

const COLORES_BOTON = ['#e53935', '#1e88e5', '#43a047', '#fb8c00'];
const NOMBRES_BOTON = ['A', 'B', 'X', 'Y'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const difAng = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const fmtT = (s) => { s = Math.max(0, s || 0); const m = Math.floor(s / 60), r = s - m * 60; return m ? `${m}:${r.toFixed(1).padStart(4, '0')}` : `${r.toFixed(1)}`; };

/**
 * @param renderer WebGLRenderer del motor · @param escena · @param cam cámara del esquiador 1
 * @param cb { onCambio(on), onBoton(i) }
 */
export function crearVREsqui(renderer, escena, cam, cb = {}) {
    renderer.xr.enabled = true;
    const dolly = new THREE.Group(); dolly.visible = false; escena.add(dolly);
    dolly.rotation.order = 'YXZ';
    const panelHud = panelVR(1.1, 0.3, 600); panelHud.mesh.position.set(0, -0.5, -1.1); panelHud.mesh.rotation.x = -0.45; dolly.add(panelHud.mesh);
    const panelPreg = panelVR(1.6, 1.1, 640); panelPreg.mesh.position.set(0, 0.12, -1.8); panelPreg.mesh.visible = false; dolly.add(panelPreg.mesh);
    // viñeta de confort: por delante del plano cercano de la cámara (el motor real corta a 0,4 m)
    const vineta = vinetaConfort();
    const k = Math.max(1, (cam.near + 0.1) / 0.15); vineta.mesh.position.z = -0.15 * k; vineta.mesh.scale.setScalar(k);
    const lector = crearLectorMandosXR(renderer);
    let mxr = lector.leer();
    const st = {
        activo: false, vista: 'detras', pos: new THREE.Vector3(), yaw: 0, pitch: 0, iniciado: false, padre: null, esquiador: null,
        preg: null, limite: 0, t0: 0, marcada: null, correcta: null, tOcultar: 0, tPreg: 0, img: null,
        aviso: '', tAviso: 0, colorAviso: '#ffd600', tPanel: 0,
    };
    const _o = new THREE.Vector3();

    const inicio = () => {
        st.activo = true; st.iniciado = false; dolly.visible = true; st.padre = cam.parent;
        dolly.add(cam); cam.position.set(0, 0, 0); cam.quaternion.identity(); cam.add(vineta.mesh);
        try { renderer.xr.setFoveation?.(1); } catch { /* */ }
        cb.onCambio?.(true);
    };
    const fin = () => {
        st.activo = false; dolly.visible = false; cam.remove(vineta.mesh);
        if (st.padre) st.padre.add(cam); else dolly.remove(cam);
        if (st.esquiador) st.esquiador.visible = true;
        cb.onCambio?.(false);
    };
    renderer.xr.addEventListener('sessionstart', inicio);
    renderer.xr.addEventListener('sessionend', fin);

    function dibujarHud(e) {
        panelHud.dibujar((c, W, H) => {
            cajaR(c, 0, 0, W, H, 40, 'rgba(6,18,36,0.82)');
            c.textBaseline = 'middle';
            c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = 'bold 58px Arial';
            c.fillText(`⏱ ${fmtT(e.terminado && e.tFinal != null ? e.tFinal : e.tiempo)}`, 26, H * 0.26);
            c.font = 'bold 38px Arial'; c.fillStyle = '#cfe3f7'; c.fillText(`🚩 ${e.puerta}/${e.total}`, 300, H * 0.27);
            c.textAlign = 'right'; c.font = 'bold 58px Arial'; c.fillStyle = '#fff'; c.fillText(`${e.kmh}`, W - 108, H * 0.26);
            c.font = 'bold 28px Arial'; c.fillStyle = '#9ec9ee'; c.fillText('km/h', W - 24, H * 0.29);
            c.textAlign = 'left'; c.font = 'bold 36px Arial';
            let l2 = `⭐ ${e.puntos}   ✔ ${e.aciertos}   ✘ ${e.fallos}${e.combo > 1 ? `   🔥×${e.combo}` : ''}`, col = '#e0e0e0';
            if (st.tAviso > 0 && st.aviso) { l2 = st.aviso; col = st.colorAviso; }
            else if (e.cuenta != null) { l2 = e.cuenta > 0 ? `Salida en ${e.cuenta}…` : '¡YA!'; col = '#69f0ae'; }
            else if (e.terminado) { l2 = e.eliminado ? '❌ Fuera' : `🏁 ¡META! ${fmtT(e.tFinal)}`; col = '#ffd54f'; }
            else if (e.sigEsPregunta && e.distPuerta != null && e.distPuerta < 30 && !st.preg) { l2 = `❓ Pregunta en ${e.distPuerta} m`; col = '#ffd54f'; }
            else if (e.distSalto != null && e.distSalto < 45 && !e.aire) { l2 = `🛫 Salto en ${e.distSalto} m · ¡agáchate!`; col = '#80d8ff'; }
            c.fillStyle = col; c.fillText(l2, 26, H * 0.6);
            c.font = '21px Arial'; c.fillStyle = '#9ec9ee';
            c.fillText(`Joystick: girar · Gatillo D: agacharse · I: frenar · B: ${st.vista === 'detras' ? 'ojos' : 'detrás'}`, 26, H * 0.87);
        });
    }
    function dibujarPregunta() {
        const q = st.preg;
        if (!q) { panelPreg.mesh.visible = false; return; }
        panelPreg.mesh.visible = true;
        panelPreg.dibujar((c, W, H) => {
            cajaR(c, 0, 0, W, H, 44, 'rgba(6,18,36,0.94)');
            c.lineWidth = 8; c.strokeStyle = '#ffd54f'; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, 42); c.stroke();
            c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = 'bold 32px Arial';
            if (st.marcada != null || st.correcta != null) {
                const ok = st.marcada != null && st.marcada === st.correcta;
                c.fillStyle = ok ? '#69f0ae' : '#ff5252';
                c.fillText(ok ? '¡BIEN! ✅' : st.marcada == null ? '⏰ ¡Tiempo! ¡Al suelo!' : '¡Al suelo!', 40, 62);
            } else {
                c.fillStyle = '#ffd54f'; c.fillText('❓ Responde con los botones del mando', 40, 62);
                if (st.limite) {
                    const resta = Math.max(0, st.limite - (performance.now() - st.t0) / 1000);
                    c.textAlign = 'right'; c.fillStyle = resta < 3 ? '#ff5252' : '#fff'; c.fillText(`⏳ ${resta.toFixed(1)} s`, W - 40, 62);
                    cajaR(c, 40, 78, W - 80, 8, 4, 'rgba(255,255,255,0.15)'); cajaR(c, 40, 78, (W - 80) * (resta / st.limite), 8, 4, resta < 3 ? '#ff5252' : '#69f0ae');
                    c.textAlign = 'left';
                }
            }
            c.fillStyle = '#fff'; c.font = 'bold 46px Arial';
            let y = textoEnLineas(c, q.enunciado, 40, 140, W - 80, 54, 3);
            const ops = (q.opciones || []).slice(0, 4), filas = ops.length > 2 ? 2 : 1, ch = 104, cw = (W - 100) / 2;
            const yOps = H - filas * ch - (filas - 1) * 14 - 36;
            if (st.img?.complete && st.img.naturalWidth) {
                const hMax = yOps - y - 14, wMax = W - 80;
                if (hMax > 60) {
                    const r = Math.min(hMax / st.img.naturalHeight, wMax / st.img.naturalWidth), w = st.img.naturalWidth * r, h = st.img.naturalHeight * r;
                    cajaR(c, (W - w) / 2 - 8, y - 18, w + 16, h + 12, 10, '#fff');
                    try { c.drawImage(st.img, (W - w) / 2, y - 12, w, h); } catch { /* */ }
                }
            }
            ops.forEach((o, i) => {
                const x = 40 + (i % 2) * (cw + 20), yy = yOps + Math.floor(i / 2) * (ch + 14);
                const fondo = st.correcta == null && st.marcada == null ? 'rgba(255,255,255,0.1)' : i === st.correcta ? 'rgba(0,200,83,0.75)' : i === st.marcada ? 'rgba(229,57,53,0.8)' : 'rgba(255,255,255,0.05)';
                cajaR(c, x, yy, cw, ch, 22, fondo);
                c.beginPath(); c.arc(x + 52, yy + ch / 2, 34, 0, Math.PI * 2); c.fillStyle = COLORES_BOTON[i]; c.fill();
                c.fillStyle = '#fff'; c.font = 'bold 42px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NOMBRES_BOTON[i], x + 52, yy + ch / 2 + 2);
                c.textAlign = 'left'; c.font = 'bold 36px Arial'; textoEnLineas(c, o, x + 100, yy + (String(o).length > 24 ? ch / 2 - 20 : ch / 2), cw - 114, 40, 2);
                c.textBaseline = 'alphabetic';
            });
        });
    }

    return {
        get activo() { return st.activo; },
        /** Centro de la vista en el mundo (cielo, nevada). */
        centro: () => dolly.position,
        /** Entrada de los mandos de las gafas (null si no hay sesión). */
        entrada() {
            if (!st.activo || !mxr.activo) return null;
            const y = mxr.izq.y || mxr.der.y;
            return {
                giro: clamp(mxr.izq.x + mxr.der.x, -1, 1),
                agachar: mxr.der.gatillo > 0.4 || y < -0.6 ? 1 : 0,
                frenar: mxr.izq.gatillo > 0.4 || mxr.izq.agarre > 0.5 || mxr.der.agarre > 0.5 || y > 0.6 ? 1 : 0,
            };
        },
        /**
         * Cada fotograma en VR: lee los mandos, coloca la plataforma detrás (o en los ojos) del esquiador p
         * y refresca los paneles. `e` = estado del esquiador para el marcador. Luego el motor dibuja con `cam`.
         */
        actualizar(p, dt, altura, e) {
            mxr = lector.leer();
            if (st.preg && st.marcada == null && st.correcta == null) {
                const i = lector.flanco('der.b1') ? 0 : lector.flanco('der.b2') ? 1 : lector.flanco('izq.b1') ? 2 : lector.flanco('izq.b2') ? 3 : -1;
                if (i >= 0 && i < (st.preg.opciones?.length || 0)) cb.onBoton?.(i);
            } else if (lector.flanco('der.b2') || lector.flanco('izq.b2')) { st.vista = st.vista === 'detras' ? 'esquiador' : 'detras'; st.iniciado = false; }
            const primero = !st.iniciado, yawAntes = st.yaw;
            if (primero) { st.yaw = p.yaw; st.pitch = 0; }
            st.esquiador = p.e?.raiz || null;
            if (st.vista === 'esquiador') {
                // en los ojos del esquiador: sin alabeo ni cabeceo, giro apenas suavizado
                if (st.esquiador) st.esquiador.visible = false;
                st.yaw += difAng(p.yaw, st.yaw) * Math.min(1, dt * 9);
                _o.set(p.x, p.y + (p.caida ? 0.8 : 1.45), p.z);
                if (primero) st.pos.copy(_o); else st.pos.lerp(_o, 1 - Math.exp(-dt * 14));
                st.pitch += (0 - st.pitch) * Math.min(1, dt * 3);
            } else {
                // detrás: giro suavizado (menos mareo), horizonte recto y un poco de cabeceo con la pendiente
                if (st.esquiador) st.esquiador.visible = true;
                st.yaw += difAng(p.yaw, st.yaw) * Math.min(1, dt * 2.5);
                const fx = Math.sin(st.yaw), fz = -Math.cos(st.yaw), dist = p.caida ? 6.2 : 5.2;
                const tx = p.x - fx * dist, tz = p.z - fz * dist;
                _o.set(tx, Math.max(p.y + 1.9, altura(tx, tz) + 1.4), tz);
                if (primero) st.pos.copy(_o); else st.pos.lerp(_o, 1 - Math.exp(-dt * 6));
                const pend = (altura(p.x + fx * 10, p.z + fz * 10) - altura(p.x, p.z)) / 10;
                st.pitch += (clamp(Math.atan(pend) * 0.6, -0.35, 0.05) - st.pitch) * Math.min(1, dt * 1.5);
            }
            st.iniciado = true;
            dolly.position.copy(st.pos); dolly.rotation.set(st.pitch, -st.yaw, 0);
            const giro = difAng(st.yaw, yawAntes);
            vineta.poner(primero ? 0 : Math.min(1, Math.max(0, Math.abs(giro) / Math.max(dt, 1e-3) - 0.3) / 0.8), dt);
            // paneles
            st.tAviso = Math.max(0, st.tAviso - dt); st.tPanel += dt;
            if (st.tPanel > 0.2 || primero) { st.tPanel = 0; if (e) dibujarHud(e); }
            if (st.preg) {
                if (st.tOcultar > 0) { st.tOcultar -= dt; if (st.tOcultar <= 0) { st.preg = null; dibujarPregunta(); } }
                else if (st.limite) { st.tPreg += dt; if (st.tPreg > 0.25) { st.tPreg = 0; dibujarPregunta(); } }
            }
        },
        mostrarPregunta(q, limite = 0) {
            st.preg = q || null; st.marcada = null; st.correcta = null; st.tOcultar = 0; st.limite = limite || 0; st.t0 = performance.now(); st.img = null;
            if (q?.imagen) {
                const img = new Image();
                if (!/^data:/.test(q.imagen)) img.crossOrigin = 'anonymous';
                img.onload = () => { if (st.preg === q) dibujarPregunta(); };
                img.src = q.imagen; st.img = img;
            }
            dibujarPregunta();
        },
        /** Marca la respuesta (i = la elegida o null si se acabó el tiempo) y la correcta; se oculta sola. */
        marcarRespuesta(i, correcta) { if (!st.preg) return; st.marcada = i; st.correcta = correcta; st.tOcultar = i === correcta ? 1.2 : 2.2; dibujarPregunta(); },
        aviso(texto, color = '#ffd600') { st.aviso = texto; st.colorAviso = color; st.tAviso = 2.2; },
        soportaVR: () => soportaVR(),
        entrar: () => entrarVR(renderer),
        salir: () => salirVR(renderer),
        /** Pruebas sin gafas: activa la plataforma y los paneles sin abrir sesión WebXR. */
        simular(on = true) { if (on) inicio(); else fin(); },
        liberar() {
            renderer.xr.removeEventListener('sessionstart', inicio); renderer.xr.removeEventListener('sessionend', fin);
            salirVR(renderer); panelHud.liberar(); panelPreg.liberar();
        },
    };
}
