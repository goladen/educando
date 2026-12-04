import { useEffect, useRef, useState } from 'react';

const NARANJA = '#c2410c';
const boton = { border: 0, borderRadius: 10, padding: '7px 11px', font: '700 14px "Segoe UI", sans-serif', cursor: 'pointer', background: '#2c3a46', color: '#fff' };
const activo = { background: NARANJA };
const TIPOS = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Marco del vídeo (16:9) dentro de la ventana, dejando sitio abajo para los controles. */
export function marcoEstudio(W, H, abajo = 196) {
    const w = Math.max(320, Math.min(W - 24, (H - abajo - 20) * 16 / 9)), h = w * 9 / 16;
    return { x: Math.round((W - w) / 2), y: 10, w: Math.round(w), h: Math.round(h) };
}

/**
 * Estudio de grabación de la clase 3D. Graba la PESTAÑA recortada al marco (así salen también las webs
 * de las pantallas: Pikt, Canva…, la webcam y los rótulos) con el micro. Si el navegador no deja capturar
 * la pestaña (móvil, Quest), graba solo el lienzo 3D.
 * Lo que va DENTRO del marco se graba; los controles van debajo y no salen.
 */
export default function Estudio({ marco, motor, cont, sentado, leccion, escena, onSalir }) {
    const [planos] = useState(() => motor.current?.planos() || []);
    const [plano, setPlano] = useState('general');
    const [micro, setMicro] = useState(true), [camara, setCamara] = useState(false), [ladoCam, setLadoCam] = useState('dcha');
    const [rotulo, setRotulo] = useState({ ver: false, titulo: '', sub: '' }), [marca, setMarca] = useState(true);
    const [estado, setEstado] = useState('listo'); // listo | cuenta | grabando | pausa
    const [cuenta, setCuenta] = useState(0), [seg, setSeg] = useState(0), [resultado, setResultado] = useState(null), [msg, setMsg] = useState('');
    const camRef = useRef(null), camStream = useRef(null), rec = useRef(null);

    useEffect(() => { motor.current?.plano('general'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
    // webcam
    useEffect(() => {
        if (!camara) return undefined;
        let vivo = true;
        navigator.mediaDevices?.getUserMedia({ video: { width: 640, height: 480 } }).then(s => {
            if (!vivo) { s.getTracks().forEach(t => t.stop()); return; }
            camStream.current = s; if (camRef.current) camRef.current.srcObject = s;
        }).catch(() => { setCamara(false); setMsg('No se ha podido abrir la cámara (¿has dado permiso?).'); });
        return () => { vivo = false; camStream.current?.getTracks().forEach(t => t.stop()); camStream.current = null; };
    }, [camara]);
    // cronómetro
    useEffect(() => {
        if (estado !== 'grabando') return undefined;
        const t = setInterval(() => setSeg(s => s + 1), 1000); return () => clearInterval(t);
    }, [estado]);
    useEffect(() => () => { rec.current?.parar?.(); }, []);

    async function empezar() {
        setMsg(''); setResultado(null);
        const partes = { pistas: [], ctx: null };
        let video = null, soloLienzo = false;
        try {
            if (navigator.mediaDevices?.getDisplayMedia) {
                const p = await navigator.mediaDevices.getDisplayMedia({
                    video: { frameRate: 30, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: true,
                    preferCurrentTab: true, selfBrowserSurface: 'include', surfaceSwitching: 'exclude', systemAudio: 'exclude',
                });
                partes.pistas.push(...p.getTracks());
                video = p.getVideoTracks()[0];
                // recortar al marco (Chrome: Region Capture); si no se puede, se graba la pestaña entera
                if (window.CropTarget && video.cropTo) { try { await video.cropTo(await window.CropTarget.fromElement(cont.current)); } catch { setMsg('Se graba la pestaña entera (no se ha podido recortar al marco).'); } }
                partes.audioPestana = p.getAudioTracks();
            } else {
                video = motor.current.lienzo.captureStream(30).getVideoTracks()[0]; soloLienzo = true; partes.pistas.push(video);
                setMsg('Este navegador no deja grabar la pestaña: se graba solo el 3D (sin las webs de las pantallas ni la webcam).');
            }
        } catch (e) {
            partes.pistas.forEach(t => t.stop());
            setMsg(e?.name === 'NotAllowedError' ? 'Has cancelado. Para grabar, elige «Esta pestaña» y pulsa Compartir.' : 'No se ha podido empezar a grabar.');
            return;
        }
        // audio: el de la pestaña (vídeos de las pantallas, sonidos) + tu micro
        const ctx = new AudioContext(), dest = ctx.createMediaStreamDestination(); partes.ctx = ctx;
        if (partes.audioPestana?.length) ctx.createMediaStreamSource(new MediaStream(partes.audioPestana)).connect(dest);
        if (micro) {
            try {
                const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
                partes.pistas.push(...m.getTracks()); ctx.createMediaStreamSource(m).connect(dest);
            } catch { setMsg('No se ha podido abrir el micrófono: se graba sin tu voz.'); }
        }
        const mime = TIPOS.find(t => window.MediaRecorder?.isTypeSupported(t)) || '';
        const r = new MediaRecorder(new MediaStream([video, ...dest.stream.getAudioTracks()]), { mimeType: mime, videoBitsPerSecond: 8_000_000, audioBitsPerSecond: 160_000 });
        const trozos = [];
        r.ondataavailable = e => { if (e.data.size) trozos.push(e.data); };
        const parar = () => { if (r.state !== 'inactive') r.stop(); };
        r.onstop = () => {
            partes.pistas.forEach(t => t.stop()); ctx.close().catch(() => { });
            const tipo = (mime.split(';')[0] || 'video/webm'), blob = new Blob(trozos, { type: tipo });
            setResultado({ url: URL.createObjectURL(blob), ext: tipo.includes('mp4') ? 'mp4' : 'webm', mb: blob.size / 1048576, soloLienzo });
            setEstado('listo'); rec.current = null;
        };
        video.addEventListener('ended', parar); // «Dejar de compartir» de Chrome
        rec.current = { r, parar };
        // cuenta atrás (no se graba: el grabador empieza al acabar)
        setEstado('cuenta');
        for (let n = 3; n > 0; n--) { setCuenta(n); await new Promise(res => setTimeout(res, 800)); }
        setCuenta(0); setSeg(0); r.start(1000); setEstado('grabando');
    }
    const pausar = () => { const r = rec.current?.r; if (!r) return; if (r.state === 'recording') { r.pause(); setEstado('pausa'); } else if (r.state === 'paused') { r.resume(); setEstado('grabando'); } };
    const ir = id => { setPlano(id); motor.current?.plano(id); };
    const grabando = estado === 'grabando' || estado === 'pausa' || estado === 'cuenta';
    const abajo = marco.y + marco.h;

    return <>
        {/* ── DENTRO del marco (se graba) ── */}
        {camara && <video ref={camRef} autoPlay muted playsInline style={{ position: 'absolute', zIndex: 4, top: abajo - marco.h * 0.3 - 16, left: ladoCam === 'dcha' ? marco.x + marco.w - marco.h * 0.3 - 16 : marco.x + 16, width: marco.h * 0.3, height: marco.h * 0.3, objectFit: 'cover', borderRadius: '50%', border: '4px solid #fff', boxShadow: '0 4px 16px rgba(0,0,0,.35)', transform: 'scaleX(-1)', background: '#000' }} />}
        {rotulo.ver && rotulo.titulo && (
            <div style={{ position: 'absolute', zIndex: 4, left: marco.x + marco.w * 0.04, top: abajo - marco.h * 0.24, maxWidth: marco.w * 0.6, pointerEvents: 'none', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <div style={{ background: NARANJA, color: '#fff', font: `800 ${Math.round(marco.h * 0.05)}px "Segoe UI", sans-serif`, padding: `${marco.h * 0.012}px ${marco.h * 0.025}px`, borderRadius: 8, display: 'inline-block' }}>{rotulo.titulo}</div>
                {rotulo.sub && <div style={{ background: 'rgba(255,255,255,.95)', color: '#24323c', font: `600 ${Math.round(marco.h * 0.032)}px "Segoe UI", sans-serif`, padding: `${marco.h * 0.008}px ${marco.h * 0.025}px`, borderRadius: 8, marginTop: 4, display: 'inline-block' }}>{rotulo.sub}</div>}
            </div>
        )}
        {marca && <div style={{ position: 'absolute', zIndex: 4, top: marco.y + marco.h * 0.03, left: marco.x + marco.w - marco.h * 0.03, transform: 'translateX(-100%)', background: 'rgba(255,255,255,.88)', color: NARANJA, font: `900 ${Math.round(marco.h * 0.034)}px "Segoe UI", sans-serif`, padding: '2px 10px', borderRadius: 8, pointerEvents: 'none' }}>pikt.es</div>}
        {estado === 'cuenta' && cuenta > 0 && <div style={{ position: 'absolute', zIndex: 5, left: marco.x, top: marco.y, width: marco.w, height: marco.h, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `900 ${Math.round(marco.h * 0.3)}px "Segoe UI", sans-serif`, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,.6)', pointerEvents: 'none' }}>{cuenta}</div>}

        {/* ── DEBAJO del marco (no se graba) ── */}
        <div style={{ position: 'absolute', zIndex: 6, left: 8, right: 8, top: abajo + 8 + (sentado?.tipo === 'tiza' ? 50 : 0), bottom: 8, display: 'flex', flexDirection: 'column', gap: 6, color: '#fff', fontFamily: '"Segoe UI", sans-serif', fontSize: 14, overflowY: 'auto' }}>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                <b style={{ marginRight: 4 }}>🎬 Planos:</b>
                {planos.map(p => <button key={p.id} style={{ ...boton, ...(plano === p.id ? activo : {}) }} onClick={() => ir(p.id)}>{p.nombre}</button>)}
                <span style={{ opacity: 0.75, fontSize: 13 }}>· o muévete con W A S D / ratón · pulsa la pantalla para usar Pikt en ella</span>
                {sentado && <button style={{ ...boton, background: '#7c2d12' }} onClick={() => motor.current?.levantarse()}>← Levantarse</button>}
                {escena && (escena.estado === 'reproduciendo'
                    ? <button style={{ ...boton, background: '#b91c1c' }} onClick={escena.parar}>⏹ Parar la escena</button>
                    : <button style={{ ...boton, background: '#7c3aed' }} disabled={escena.estado === 'preparando'} onClick={escena.reproducir}>🎭 {escena.estado === 'preparando' ? escena.progreso || 'Preparando…' : 'Reproducir la escena'}</button>)}
                {escena?.estado === 'preparando' && <button style={boton} onClick={escena.saltar}>⏩ Empezar ya</button>}
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                {!grabando
                    ? <button style={{ ...boton, background: '#dc2626', fontSize: 15 }} onClick={empezar}>⏺ Grabar</button>
                    : <>
                        <button style={{ ...boton, background: '#dc2626' }} disabled={estado === 'cuenta'} onClick={() => rec.current?.parar()}>⏹ Parar</button>
                        <button style={boton} disabled={estado === 'cuenta'} onClick={pausar}>{estado === 'pausa' ? '▶ Seguir' : '⏸ Pausa'}</button>
                        <span style={{ fontWeight: 800, color: estado === 'pausa' ? '#fbbf24' : '#f87171', minWidth: 70 }}>● {reloj(seg)}</span>
                    </>}
                <button style={{ ...boton, ...(micro ? activo : {}) }} disabled={grabando} onClick={() => setMicro(v => !v)}>🎙️ Micro {micro ? 'sí' : 'no'}</button>
                <button style={{ ...boton, ...(camara ? activo : {}) }} onClick={() => setCamara(v => !v)}>📷 Mi cámara</button>
                {camara && <button style={boton} onClick={() => setLadoCam(l => (l === 'dcha' ? 'izda' : 'dcha'))}>↔ Cámara a la {ladoCam === 'dcha' ? 'izquierda' : 'derecha'}</button>}
                <button style={{ ...boton, ...(marca ? activo : {}) }} onClick={() => setMarca(v => !v)}>💧 pikt.es</button>
                <button style={{ ...boton, ...(rotulo.ver ? activo : {}) }} onClick={() => setRotulo(r => ({ ...r, ver: !r.ver }))}>🏷️ Rótulo</button>
                <input aria-label="Título del rótulo" value={rotulo.titulo} maxLength={60} onChange={e => setRotulo(r => ({ ...r, titulo: e.target.value, ver: true }))} placeholder="Título (ej.: Cálculo mental en Pikt)" style={{ padding: '6px 8px', borderRadius: 8, border: 0, width: 220 }} />
                <input aria-label="Subtítulo del rótulo" value={rotulo.sub} maxLength={80} onChange={e => setRotulo(r => ({ ...r, sub: e.target.value }))} placeholder="Subtítulo" style={{ padding: '6px 8px', borderRadius: 8, border: 0, width: 170 }} />
                <span style={{ flex: 1 }} />
                <button style={{ ...boton, background: '#4b5563' }} disabled={grabando} onClick={onSalir}>✕ Salir del estudio</button>
            </div>
            {leccion && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', background: 'rgba(255,255,255,.08)', borderRadius: 10, padding: '6px 8px' }}>
                    <button style={boton} onClick={leccion.anterior}>◀</button>
                    <span style={{ fontWeight: 800, paddingTop: 6 }}>{leccion.paso}</span>
                    <button style={{ ...boton, ...activo }} onClick={leccion.siguiente}>▶</button>
                    {leccion.notas && <div style={{ flex: 1, fontSize: 15.5, lineHeight: 1.4 }}>📝 {leccion.notas}</div>}
                </div>
            )}
            {msg && <div role="status" style={{ color: '#fcd34d' }}>{msg}</div>}
        </div>

        {resultado && (
            <div role="dialog" aria-label="Vídeo grabado" style={{ position: 'absolute', inset: 0, zIndex: 9, background: 'rgba(10,16,22,.75)', display: 'flex', padding: 16 }}>
                <div style={{ margin: 'auto', width: 'min(760px, 100%)', background: '#fffcf5', borderRadius: 18, padding: 16, color: '#24323c' }}>
                    <h2 style={{ margin: '0 0 10px', fontSize: 20 }}>🎬 Tu vídeo</h2>
                    <video src={resultado.url} controls style={{ width: '100%', borderRadius: 10, background: '#000' }} />
                    <p style={{ fontSize: 14, margin: '8px 0' }}>{resultado.ext.toUpperCase()} · {resultado.mb.toFixed(1)} MB{resultado.ext === 'webm' ? ' · Si tu programa no abre WebM, súbelo tal cual a YouTube o Drive: lo aceptan.' : ''}</p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <a href={resultado.url} download={`pikt-aula-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.${resultado.ext}`} style={{ ...boton, background: NARANJA, textDecoration: 'none' }}>⬇️ Descargar</a>
                        <button style={{ ...boton, background: '#4b5563' }} onClick={() => setResultado(null)}>Grabar otro</button>
                    </div>
                </div>
            </div>
        )}
    </>;
}
