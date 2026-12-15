// Serverless function — Vercel
//
// Puente con la Admin API de Cloudinary para el panel de administración del
// Visor 3D. CLOUDINARY_API_SECRET vive SOLO aquí: el navegador nunca la ve.
//
// Toda llamada exige el idToken de Firebase del usuario y comprueba contra
// Google que ese token es válido y que el email es el del administrador. Sin
// esa comprobación el endpoint quedaría abierto a cualquiera.
//
// Variables de entorno necesarias (Vercel → Settings → Environment Variables):
//     CLOUDINARY_API_KEY
//     CLOUDINARY_API_SECRET
//     VITE_CLOUDINARY_CLOUD     (el mismo cloud name que usa el cliente)
//
// La apiKey de Firebase se reutiliza de VITE_FIREBASE_API_KEY, que ya existe en
// el proyecto: en Vercel todas las variables llegan a las funciones por
// process.env, el prefijo VITE_ solo afecta al empaquetado del cliente.

import { createHash } from 'node:crypto';
import { exigirAdmin, credencialesCloudinary, usuarioDelToken } from './_auth.js';

/**
 * Firma de Cloudinary: parámetros ordenados alfabéticamente, unidos como
 * k=v&k=v, con el api_secret pegado al final, todo en SHA-1.
 */
function firmar(params, secret) {
    const cadena = Object.keys(params).sort().map(k => `${k}=${params[k]}`).join('&');
    return createHash('sha1').update(cadena + secret).digest('hex');
}

const ID_NV = /^[A-Za-z0-9]{10,30}$/;

/**
 * Lee nuestra_vida/{id} por la API REST de Firestore (la lectura del doc es
 * pública en las reglas). Devuelve { abierto, ownerUid } o null si no existe.
 */
async function leerJuegoNV(id) {
    const key = process.env.VITE_FIREBASE_API_KEY || process.env.FIREBASE_WEB_API_KEY;
    const proyecto = process.env.VITE_FIREBASE_PROJECT_ID || 'aprendiendo-db0b3';
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${proyecto}/databases/(default)/documents/nuestra_vida/${id}?key=${key}`);
    if (r.status === 404) return null;
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data?.error?.message || `Firestore respondió ${r.status}`);
    const f = data.fields || {};
    return { abierto: f.abierto?.booleanValue === true, ownerUid: f.ownerUid?.stringValue || '' };
}

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    // Imagen de una comunidad: la puede subir cualquier usuario con sesión, pero
    // la firma fija la carpeta y los formatos, así que no sirve para otra cosa.
    if (req.body?.accion === 'firmarImagenComunidad') {
        const idToken = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
        let usuario = null;
        try { usuario = idToken ? await usuarioDelToken(idToken) : null; }
        catch (e) { return res.status(500).json({ error: e.message }); }
        if (!usuario) return res.status(401).json({ error: 'Inicia sesión para subir imágenes.' });
        const credsImg = credencialesCloudinary();
        if (!credsImg) return res.status(500).json({ error: 'Cloudinary no está configurado en el servidor.' });
        const timestamp = Math.round(Date.now() / 1000);
        const params = { allowed_formats: 'jpg,jpeg,png,webp', folder: 'comunidades', timestamp };
        return res.status(200).json({ cloud: credsImg.cloud, apiKey: credsImg.apiKey, ...params, signature: firmar(params, credsImg.secret) });
    }

    // «El juego de nuestras vidas»: los amigos suben su foto SIN sesión, solo si
    // el juego existe y está abierto. La carpeta queda fijada en la firma.
    if (req.body?.accion === 'firmarFotoNuestraVida') {
        const juegoId = String(req.body.juegoId || '');
        if (!ID_NV.test(juegoId)) return res.status(400).json({ error: 'Juego no válido.' });
        let juego;
        try { juego = await leerJuegoNV(juegoId); }
        catch (e) { return res.status(500).json({ error: e.message }); }
        if (!juego) return res.status(404).json({ error: 'Este juego no existe.' });
        if (!juego.abierto) return res.status(403).json({ error: 'El creador ha cerrado este juego.' });
        const credsNV = credencialesCloudinary();
        if (!credsNV) return res.status(500).json({ error: 'Cloudinary no está configurado en el servidor.' });
        const timestamp = Math.round(Date.now() / 1000);
        const params = { allowed_formats: 'jpg,jpeg,png,webp', folder: `nuestravida/${juegoId}`, timestamp, transformation: 'c_limit,w_1200,h_1200' };
        return res.status(200).json({ cloud: credsNV.cloud, apiKey: credsNV.apiKey, ...params, signature: firmar(params, credsNV.secret) });
    }

    // Borrar todas las fotos de un juego: solo su dueño.
    if (req.body?.accion === 'borrarNuestraVida') {
        const juegoId = String(req.body.juegoId || '');
        if (!ID_NV.test(juegoId)) return res.status(400).json({ error: 'Juego no válido.' });
        const idToken = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
        let usuario = null, juego = null;
        try {
            usuario = idToken ? await usuarioDelToken(idToken) : null;
            if (usuario) juego = await leerJuegoNV(juegoId);
        } catch (e) { return res.status(500).json({ error: e.message }); }
        if (!usuario) return res.status(401).json({ error: 'Inicia sesión.' });
        if (!juego) return res.status(200).json({ ok: true, borradas: 0 });
        if (juego.ownerUid !== usuario.uid) return res.status(403).json({ error: 'Solo el creador puede borrar el juego.' });
        const credsNV = credencialesCloudinary();
        if (!credsNV) return res.status(500).json({ error: 'Cloudinary no está configurado en el servidor.' });
        const authNV = 'Basic ' + Buffer.from(`${credsNV.apiKey}:${credsNV.secret}`).toString('base64');
        const q = new URLSearchParams({ prefix: `nuestravida/${juegoId}/` });
        const r = await fetch(`https://api.cloudinary.com/v1_1/${credsNV.cloud}/resources/image/upload?${q}`, { method: 'DELETE', headers: { Authorization: authNV } });
        const data = await r.json().catch(() => ({}));
        if (!r.ok) return res.status(r.status).json({ error: data?.error?.message || 'Error de Cloudinary' });
        return res.status(200).json({ ok: true, borradas: Object.keys(data.deleted || {}).length });
    }

    if (!(await exigirAdmin(req, res))) return;

    const creds = credencialesCloudinary();
    if (!creds) {
        return res.status(500).json({ error: 'Cloudinary no está configurado en el servidor (VITE_CLOUDINARY_CLOUD / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET).' });
    }
    const { cloud, apiKey, secret } = creds;

    // ── llamada a Cloudinary ────────────────────────────────────────────────
    const { accion = 'listar', carpeta = 'modelos3d', cursor = null, publicId = null } = req.body || {};
    const auth = 'Basic ' + Buffer.from(`${apiKey}:${secret}`).toString('base64');
    const base = `https://api.cloudinary.com/v1_1/${cloud}`;

    try {
        if (accion === 'listar') {
            // Los .glb/.gltf se suben como resource_type "raw".
            const q = new URLSearchParams({ type: 'upload', prefix: carpeta, max_results: '100' });
            if (cursor) q.set('next_cursor', cursor);
            const r = await fetch(`${base}/resources/raw?${q}`, { headers: { Authorization: auth } });
            const data = await r.json();
            if (!r.ok) return res.status(r.status).json({ error: data?.error?.message || 'Error de Cloudinary' });

            const assets = (data.resources || [])
                .filter(a => /\.(glb|gltf)$/i.test(a.public_id) || /\.(glb|gltf)$/i.test(a.secure_url))
                .map(a => ({
                    publicId: a.public_id,
                    url: a.secure_url,
                    bytes: a.bytes,
                    formato: a.format || (a.public_id.match(/\.(glb|gltf)$/i)?.[1] || ''),
                    creado: a.created_at,
                }));
            return res.status(200).json({ assets, cursor: data.next_cursor || null });
        }

        if (accion === 'firmar') {
            // Subida firmada: el navegador manda el archivo DIRECTO a Cloudinary
            // con esta firma, así no pasa por la función (que tiene límite de
            // tamaño) y no hace falta un upload preset unsigned público.
            const timestamp = Math.round(Date.now() / 1000);
            const aFirmar = { folder: carpeta, timestamp };
            return res.status(200).json({
                cloud,
                apiKey,
                timestamp,
                folder: carpeta,
                signature: firmar(aFirmar, secret),
            });
        }

        if (accion === 'uso') {
            const r = await fetch(`${base}/usage`, { headers: { Authorization: auth } });
            const data = await r.json();
            if (!r.ok) return res.status(r.status).json({ error: data?.error?.message || 'Error de Cloudinary' });
            return res.status(200).json({
                creditos: data.credits || null,
                almacenamiento: data.storage || null,
                ancho_banda: data.bandwidth || null,
            });
        }

        if (accion === 'borrar') {
            if (!publicId) return res.status(400).json({ error: 'Falta publicId.' });
            // La Admin API espera los public_ids en la QUERY STRING: en un DELETE
            // no lee el cuerpo del formulario y respondería "ok" sin borrar nada.
            const q = new URLSearchParams();
            q.append('public_ids[]', publicId);
            const r = await fetch(`${base}/resources/raw/upload?${q}`, {
                method: 'DELETE',
                headers: { Authorization: auth },
            });
            const data = await r.json();
            if (!r.ok) return res.status(r.status).json({ error: data?.error?.message || 'Error de Cloudinary' });

            // data.deleted = { "<public_id>": "deleted" | "not_found" }
            const estado = data?.deleted?.[publicId] || 'desconocido';
            if (estado !== 'deleted') {
                return res.status(404).json({ error: `Cloudinary no ha borrado el archivo (estado: ${estado}).`, deleted: data.deleted });
            }
            return res.status(200).json({ ok: true, publicId, estado });
        }

        return res.status(400).json({ error: `Acción desconocida: ${accion}` });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}
