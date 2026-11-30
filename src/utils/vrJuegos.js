// ─── Realidad virtual (WebXR) para los juegos 3D con vehículo: Racing 3D y Pilota el avión ───
// Pensado para las Meta Quest (navegador de las gafas) y sus mandos «xr-standard»:
//   gatillo = buttons[0] · agarre = buttons[1] · joystick = axes[2], axes[3]
//   botones: mando derecho A = buttons[4], B = buttons[5]; mando izquierdo X = buttons[4], Y = buttons[5]
// El HTML de la interfaz no se ve dentro de las gafas: los paneles (salpicadero, preguntas) se
// dibujan en lienzos 2D y se pegan a una «plataforma» (dolly) que sigue al vehículo.
import * as THREE from 'three';

export async function soportaVR() {
    try { return !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-vr')); } catch { return false; }
}

/** Abre la sesión inmersiva (debe llamarse desde un toque o clic del usuario). */
export async function entrarVR(renderer) {
    const ses = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
    renderer.xr.setReferenceSpaceType('local');
    await renderer.xr.setSession(ses);
}

export function salirVR(renderer) { try { renderer.xr.getSession?.()?.end(); } catch { /* */ } }

/**
 * Panel con un lienzo 2D. `ancho` y `alto` en metros; `px` = píxeles por metro.
 * Se ve siempre por delante del mundo (sin prueba de profundidad).
 */
export function panelVR(ancho, alto, px = 700) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(ancho * px); canvas.height = Math.round(alto * px);
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
    mesh.renderOrder = 1000; mesh.frustumCulled = false;
    return {
        mesh, canvas, ctx, W: canvas.width, H: canvas.height,
        /** Dibuja con fn(ctx, W, H) y sube la textura. */
        dibujar(fn) { ctx.clearRect(0, 0, canvas.width, canvas.height); fn(ctx, canvas.width, canvas.height); tex.needsUpdate = true; },
        liberar() { tex.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); },
    };
}

/** Rectángulo redondeado relleno. */
export function cajaR(ctx, x, y, w, h, r, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

/** Texto que se parte en líneas para caber en `ancho`. Devuelve la y final. */
export function textoEnLineas(ctx, texto, x, y, ancho, alto, maxLineas = 3) {
    const palabras = String(texto || '').split(/\s+/); const lineas = []; let act = '';
    for (const p of palabras) { const prueba = act ? act + ' ' + p : p; if (ctx.measureText(prueba).width > ancho && act) { lineas.push(act); act = p; } else act = prueba; }
    if (act) lineas.push(act);
    if (lineas.length > maxLineas) { lineas.length = maxLineas; lineas[maxLineas - 1] = lineas[maxLineas - 1].replace(/\s*\S*$/, '') + '…'; }
    lineas.forEach((l, i) => ctx.fillText(l, x, y + i * alto));
    return y + lineas.length * alto;
}

/**
 * Lee los mandos de las gafas. Devuelve { activo, izq, der } con
 * { x, y (joystick, −1..1, y positivo = hacia abajo), gatillo, agarre, b1 (X o A), b2 (Y o B) } y
 * `flanco(nombre)` = true solo en el fotograma en que se pulsa ese botón ('der.b1', 'izq.b2'…).
 */
export function crearLectorMandosXR(renderer) {
    const antes = {};
    const vacio = () => ({ x: 0, y: 0, gatillo: 0, agarre: 0, b1: false, b2: false, stick: false });
    const estado = { activo: false, izq: vacio(), der: vacio() };
    const pulsadosAhora = {};
    return {
        leer() {
            const ses = renderer.xr.getSession?.();
            estado.activo = false; estado.izq = vacio(); estado.der = vacio();
            if (!ses) return estado;
            for (const src of ses.inputSources) {
                const gp = src.gamepad; if (!gp) continue;
                const lado = src.handedness === 'left' ? 'izq' : 'der';
                const ax = gp.axes.length >= 4 ? gp.axes[2] : (gp.axes[0] || 0), ay = gp.axes.length >= 4 ? gp.axes[3] : (gp.axes[1] || 0);
                const m = estado[lado];
                m.x = Math.abs(ax) > 0.1 ? ax : 0; m.y = Math.abs(ay) > 0.1 ? ay : 0;
                m.gatillo = gp.buttons[0]?.value || 0; m.agarre = gp.buttons[1]?.value || 0;
                m.stick = !!gp.buttons[3]?.pressed; m.b1 = !!gp.buttons[4]?.pressed; m.b2 = !!gp.buttons[5]?.pressed;
                estado.activo = true;
            }
            for (const lado of ['izq', 'der']) for (const b of ['b1', 'b2', 'stick']) {
                const k = `${lado}.${b}`, ahora = estado[lado][b];
                pulsadosAhora[k] = ahora && !antes[k]; antes[k] = ahora;
            }
            const g = (k, v) => { const ahora = v > 0.6; const r = ahora && !antes[k]; antes[k] = ahora; pulsadosAhora[k] = r; };
            g('der.gatillo', estado.der.gatillo); g('izq.gatillo', estado.izq.gatillo);
            return estado;
        },
        flanco(nombre) { return !!pulsadosAhora[nombre]; },
    };
}

/** Viñeta de confort (bordes oscuros) pegada a la cámara; nivel 0..1. Devuelve { mesh, poner(nivel) }. */
export function vinetaConfort() {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.ShaderMaterial({
        transparent: true, depthTest: false, depthWrite: false, fog: false, uniforms: { nivel: { value: 0 } },
        vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform float nivel; varying vec2 vP; void main(){ float r = length(vP); float r0 = mix(0.22, 0.075, nivel); float a = smoothstep(r0, r0 + 0.09, r) * clamp(nivel * 1.4, 0.0, 0.92); gl_FragColor = vec4(0.0, 0.0, 0.0, a); }',
    }));
    mesh.position.set(0, 0, -0.15); mesh.renderOrder = 1001; mesh.frustumCulled = false; mesh.visible = false;
    let nivel = 0;
    return {
        mesh,
        poner(objetivo, dt) {
            nivel += (objetivo - nivel) * Math.min(1, dt * (objetivo > nivel ? 5 : 2));
            mesh.material.uniforms.nivel.value = nivel; mesh.visible = nivel > 0.02;
        },
    };
}
