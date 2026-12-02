import { useState, useEffect, useRef } from 'react';
import { validarNombre } from './utils/filtroNombres';
import { db } from './firebase';
import { doc, updateDoc, addDoc, getDoc, collection, query, where, getDocs, orderBy, limit, getCountFromServer,increment } from 'firebase/firestore';
import confetti from 'canvas-confetti';
import { guardarRegistroLocal } from './utils/registrosLocales';
import { contenidoDeRecurso, registrarRespuesta } from './utils/progreso';
import { factorLetra, letraAjustada } from './utils/encajeTexto';
import { BotonPantallaDual, esMitadDual } from './components/JuegoDual';

// --- IMPORTACIÓN DE AUDIOS ---
import correctSoundFile from './assets/correct-choice-43861.mp3';
import wrongSoundFile from './assets/negative_beeps-6008.mp3';
import winSoundFile from './assets/applause-small-audience-97257.mp3';
import { leerCompeticionUrl, soloPrimitivos } from './utils/retoLink';
import ModalEnviarCompeticion from './components/ModalEnviarCompeticion';
import startSoundFile from './assets/inicio-juego.mp3'; // NUEVO

// URL externa para el reloj (Tic-Tac)
const TICK_SOUND_URL = 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_73686360b7.mp3?filename=clock-ticking-2-106637.mp3';

// --- ESTILOS CSS ---
const STYLES = `
  :root { --azul: #273c75; --naranja: #e67e22; --verde: #2ecc71; --rojo: #e74c3c; --amarillo: #f1c40f; --violeta: #9b59b6; }
  .game-wrapper { font-family: 'Segoe UI', sans-serif; background: radial-gradient(circle, #2f3640, #1e272e); height: 100vh; width: 100vw; display: flex; justify-content: center; align-items: center; color: white; overflow: hidden; position: relative; }
  
  /* MENÚS */
  .card-menu { background: rgba(0,0,0,0.85); padding: 40px; border-radius: 20px; width: 90%; max-width: 500px; backdrop-filter: blur(15px); border: 1px solid rgba(255,255,255,0.1); text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.5); z-index: 100; position: relative; animation: fadeIn 0.5s ease; }
  .btn-primary { width: 100%; padding: 15px; margin-bottom: 12px; border: none; border-radius: 30px; font-weight: bold; cursor: pointer; background: var(--azul); color: white; transition: 0.3s; font-size: 1.1rem; box-shadow: 0 4px 15px rgba(39, 60, 117, 0.4); }
  .btn-primary:hover { transform: scale(1.02); }
  
  .btn-duel { width: 100%; padding: 15px; margin-bottom: 12px; border: none; border-radius: 30px; font-weight: bold; cursor: pointer; background: linear-gradient(90deg, var(--azul) 50%, var(--naranja) 50%); color: white; text-shadow: 1px 1px 2px black; font-size: 1.1rem; box-shadow: 0 4px 15px rgba(0,0,0,0.3); transition: 0.3s; }
  .btn-duel:hover { transform: scale(1.02); }

  .btn-ranking { width: 100%; padding: 15px; margin-bottom: 12px; border: none; border-radius: 30px; font-weight: bold; cursor: pointer; background: #8e44ad; color: white; font-size: 1.1rem; display: flex; align-items: center; justify-content: center; gap: 10px; transition: 0.3s; }
  .btn-back { background: transparent; border: 2px solid #555; color: #ccc; width: 100%; padding: 10px; border-radius: 30px; cursor: pointer; margin-top: 10px; font-weight: bold; transition: 0.3s; }
  .btn-back:hover { border-color: #fff; color: #fff; }

  /* GAME */
  #game-container { position: relative; width: 650px; height: 650px; display: flex; justify-content: center; align-items: center; transition: background 0.3s; border-radius: 50%; }
  .turno-p2 #panel-central { border-color: var(--naranja); box-shadow: 0 0 30px rgba(230, 126, 34, 0.1); }
  
  #rosco { position: relative; width: 550px; height: 550px; list-style: none; padding: 0; margin: 0; }
  .letra-circulo { position: absolute; width: 45px; height: 45px; background: var(--azul); border: 3px solid #1e272e; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-weight: bold; font-size: 1.2rem; transition: all 0.3s; color: white; box-shadow: 0 5px 15px rgba(0,0,0,0.3); z-index: 1; }
  .p2-active .letra-circulo { background: var(--naranja); }
  
  .acierto { background: var(--verde) !important; transform: scale(1.1); box-shadow: 0 0 15px var(--verde); border-color: white !important; }
  .fallo { background: var(--rojo) !important; opacity: 0.7; }
  .actual { transform: scale(1.6); z-index: 10; box-shadow: 0 0 30px var(--amarillo); background: var(--amarillo) !important; color: black !important; border-color: white !important; }
  
  #panel-central { position: absolute; width: 380px; height: 380px; text-align: center; background: rgba(30, 39, 46, 0.85); border-radius: 50%; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 20px; backdrop-filter: blur(10px); border: 2px solid rgba(255,255,255,0.1); box-shadow: inset 0 0 50px rgba(0,0,0,0.5); }
  
  #marcador-dual { display: flex; gap: 20px; margin-bottom: 10px; width: 100%; justify-content: center; }
  .ficha { padding: 5px 20px; border-radius: 20px; font-weight: bold; font-size: 1rem; opacity: 0.4; transition: 0.3s; border: 2px solid transparent; transform: scale(0.9); }
  .ficha.activa { opacity: 1; transform: scale(1.1); border-color: white; box-shadow: 0 0 15px rgba(255,255,255,0.2); }

  #timer { font-size: 3rem; color: var(--amarillo); margin: 0; font-family: monospace; font-weight: bold; text-shadow: 0 0 10px rgba(241, 196, 15, 0.5); }
  .timer-warning { color: var(--rojo) !important; animation: blink 0.5s infinite; }
  
  #letra-grande { font-size: 4rem; margin: 0; color: white; font-weight: 800; line-height: 1; text-shadow: 0 4px 0 rgba(0,0,0,0.3); }
  #pregunta-box { height: 90px; overflow-y: auto; margin: 10px 0; width: 95%; font-size: 1.1rem; line-height: 1.4; color: #ecf0f1; font-weight: 500; }
  
  #respuesta-usuario { width: 80%; padding: 15px; margin: 15px 0; border-radius: 30px; border: none; font-size: 1.3rem; text-align: center; background: white; color: #2c3e50; outline: none; font-weight: bold; box-shadow: 0 5px 15px rgba(0,0,0,0.2); }
  #respuesta-usuario:focus { box-shadow: 0 0 0 4px rgba(52, 152, 219, 0.5); }
  
  .controles { display: flex; gap: 15px; margin-top: 5px; width: 100%; justify-content: center; }
  .btn-ok { background: var(--verde); padding: 12px 30px; border-radius: 25px; color: white; border: none; font-weight: bold; cursor: pointer; transition: 0.2s; font-size: 1rem; }
  .btn-ok:hover { transform: scale(1.05); background: #27ae60; }
  .btn-pasa { background: var(--amarillo); padding: 12px 30px; border-radius: 25px; color: black; border: none; font-weight: bold; cursor: pointer; transition: 0.2s; font-size: 1rem; }
  .btn-pasa:hover { transform: scale(1.05); background: #f39c12; }

  /* RANKING & WINNER */
  .ranking-row { display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.1); font-size: 1rem; }
  .rank-pos { width: 30px; font-weight: bold; color: var(--amarillo); }
  .rank-name { flex: 1; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rank-score { font-weight: bold; color: var(--verde); }
  .winner-title { font-size: 2.5rem; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 2px; text-shadow: 0 0 20px rgba(255,255,255,0.5); }
  
  /* NEON ERROR MODAL - VERSIÓN COMPACTA */
  .modal-overlay { 
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; 
      background: rgba(0,0,0,0.9); z-index: 9999; 
      display: flex; justify-content: center; align-items: center; 
      backdrop-filter: blur(5px); 
  }
  
  .neon-card { 
      background: #1a1a1a; 
      padding: 25px; 
      border-radius: 15px; 
      border: 3px solid #ff003c; 
      box-shadow: 0 0 20px #ff003c, inset 0 0 10px #ff003c; 
      text-align: center; 
      color: white; 
      width: 90%; 
      max-width: 400px; 
      animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); 
      display: flex; flex-direction: column; align-items: center; justify-content: center; 
  }

  .neon-title { 
      font-size: 1.8rem; 
      color: #ff003c; 
      text-shadow: 0 0 10px #ff003c; 
      margin-bottom: 10px; 
      font-weight: bold; 
      text-transform: uppercase; 
      letter-spacing: 2px; 
  }

  .neon-answer-label { 
      font-size: 1rem; 
      color: #ccc; 
      margin-bottom: 10px; 
      text-transform: uppercase; 
      letter-spacing: 1px; 
  }
  
  .neon-answer { 
      font-size: 1.5rem; 
      font-weight: bold; 
      color: white; 
      margin-bottom: 20px; 
      text-shadow: 0 0 10px rgba(255, 255, 255, 0.8); 
      line-height: 1.2; 
      background: rgba(255, 0, 60, 0.1); 
      padding: 10px 15px; 
      border-radius: 8px;
      border: 1px solid #ff003c;
      width: 100%;
      word-wrap: break-word;
      box-sizing: border-box; 
  }
  
  .neon-btn { 
      background: transparent; 
      border: 2px solid #ff003c; 
      color: #ff003c; 
      padding: 10px 30px; 
      font-size: 1.1rem; 
      font-weight: bold; 
      text-transform: uppercase; 
      letter-spacing: 1px; 
      cursor: pointer; 
      transition: 0.3s; 
      box-shadow: 0 0 10px #ff003c; 
      border-radius: 50px; 
  }
  
  .neon-btn:hover { 
      background: #ff003c; 
      color: white; 
      box-shadow: 0 0 30px #ff003c; 
      transform: scale(1.05); 
  }

  /* BOTÓN MARKETING (Para no registrados) */
  .btn-marketing { width: 100%; padding: 15px; margin-top: 15px; border: none; border-radius: 30px; font-weight: bold; cursor: pointer; background: linear-gradient(45deg, #FF9800, #F44336); color: white; font-size: 1.1rem; box-shadow: 0 4px 15px rgba(244, 67, 54, 0.4); animation: pulse 2s infinite; }

  @keyframes blink { 50% { opacity: 0.5; } }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes popIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
  @media (max-width: 700px) { #game-container { transform: scale(0.6); } }
`;

// ─── Modal Enviar al Profesor ─────────────────────────────────────────────────
// Enlace de competición (&comp=…&cat=…): la puntuación va a esa prueba, no al profesor
function ModalEnviarProfe(p) {
    const comp = leerCompeticionUrl();
    if (comp) return <ModalEnviarCompeticion compId={comp.compId} catId={comp.catId} puntos={Number(p.datos?.aciertos) || 0}
        detalle={soloPrimitivos(p.datos)} nombreJuego="Pasapalabra" tituloReto={comp.titulo} onClose={p.onClose} />;
    return <ModalEnviarProfeBase {...p} />;
}

function ModalEnviarProfeBase({ datos, onClose }) {
    const [codigo, setCodigo]   = useState('');
    const [nombre, setNombre]   = useState('');
    const [curso,  setCurso]    = useState('');
    const [enviando, setEnviando] = useState(false);
    const [enviado,  setEnviado]  = useState(false);
    const [error,    setError]    = useState('');

    const enviar = async () => {
        const code = codigo.trim().toUpperCase();
        if (!nombre.trim()) { setError('Escribe tu nombre.'); return; }
        if (!validarNombre(nombre).ok) { setError(validarNombre(nombre).mensaje); return; }
        if (!code) { setError('Escribe el código del profesor.'); return; }
        setEnviando(true); setError('');
        try {
            const codigoDoc = await getDoc(doc(db, 'codigos_profesor', code));
            if (!codigoDoc.exists()) { setError('Código no encontrado.'); setEnviando(false); return; }
            await addDoc(collection(db, 'informes_juegos'), {
                tipo: 'PASAPALABRA', modalidad: 'Individual', fecha: new Date(),
                recursoId: datos.recursoId, recursoTitulo: datos.recursoTitulo,
                hoja: datos.hoja, codigoProfesor: code,
                jugadores: [{ nombre: nombre.trim(), curso: curso.trim(), aciertos: datos.aciertos, fallos: datos.fallos, hoja: datos.hoja }],
            });
            guardarRegistroLocal('PASAPALABRA', {
                titulo: datos.recursoTitulo, aciertos: datos.aciertos,
                intentos: (datos.aciertos || 0) + (datos.fallos || 0),
                nombre: nombre.trim(), curso: curso.trim(), via: 'profesor',
            });
            setEnviado(true);
        } catch(e) { setError('Error: ' + e.message); }
        setEnviando(false);
    };

    return (
        <div className="modal-overlay" style={{ zIndex: 10000 }}>
            <div style={{ background: '#1e272e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 20, width: '100%', maxWidth: 380, padding: '26px 28px', boxShadow: '0 30px 80px rgba(0,0,0,0.7)', color: 'white', fontFamily: "'Segoe UI', sans-serif" }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#f1c40f' }}>📤 Enviar al profesor</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', fontSize: '1.2rem' }}>✕</button>
                </div>
                {enviado ? (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <div style={{ fontSize: '3rem', marginBottom: 10 }}>✅</div>
                        <div style={{ color: '#2ecc71', fontWeight: 700, fontSize: '1.1rem' }}>¡Informe enviado!</div>
                        <div style={{ marginTop: 8, color: '#aaa', fontSize: '0.9rem' }}>{datos.aciertos} aciertos · {datos.fallos} fallos</div>
                        <button onClick={onClose} style={{ marginTop: 16, padding: '9px 22px', borderRadius: 10, border: 'none', background: 'rgba(255,255,255,0.1)', cursor: 'pointer', color: 'white', fontFamily: 'inherit' }}>Cerrar</button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {[['nombre', 'Nombre y apellido', nombre, setNombre, 'Tu nombre completo', false],
                          ['curso',  'Curso',             curso,  setCurso,  'Ej: 3º ESO A',       false],
                          ['codigo', 'Código del profesor', codigo, v => setCodigo(v.toUpperCase()), 'Ej: PROF01', true]
                        ].map(([key, label, val, setter, ph, mono]) => (
                            <div key={key}>
                                <label style={{ fontSize: '0.78rem', color: '#aaa', fontWeight: 600, display: 'block', marginBottom: 4 }}>{label}</label>
                                <input value={val} onChange={e => setter(e.target.value)} placeholder={ph} maxLength={key==='codigo'?10:undefined}
                                    style={{ padding: '9px 12px', borderRadius: 9, border: '1.5px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit', letterSpacing: mono ? 2 : 0, fontWeight: mono ? 700 : 400 }}/>
                            </div>
                        ))}
                        {error && <div style={{ color: '#e74c3c', fontSize: '0.8rem' }}>⚠ {error}</div>}
                        <div style={{ display: 'flex', gap: 9, marginTop: 4 }}>
                            <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', cursor: 'pointer', color: 'white', fontFamily: 'inherit' }}>Cancelar</button>
                            <button onClick={enviar} disabled={enviando} style={{ flex: 2, padding: '10px', borderRadius: 10, border: 'none', background: enviando ? '#555' : 'linear-gradient(135deg,#3498db,#2980b9)', color: 'white', fontWeight: 700, cursor: enviando ? 'default' : 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                                {enviando ? 'Enviando…' : '📤 Enviar'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function PasapalabraGame({ recurso, usuario, alTerminar, modoOlimpico = false, tiempoOlimpico = null, onOlimpicoFinish = null, hojaOlimpica = 'General', autoStart = false, hojaInicial = null }) {
    const [fase, setFase] = useState('SETUP');
    const [modoDuelo, setModoDuelo] = useState(false);
    const [hojaSeleccionada, setHojaSeleccionada] = useState('General');
    const [jugadores, setJugadores] = useState([]);
    const [turno, setTurno] = useState(0);
    const [verRanking, setVerRanking] = useState(false);
   

    // Detectar si es invitado
    const esInvitado = !usuario || !usuario.email;

    // --- REPRODUCCIÓN DE SONIDO ---
    const playSound = (type) => {
        let file = null;
        if (type === 'CORRECT') file = correctSoundFile;
        else if (type === 'WRONG') file = wrongSoundFile;
        else if (type === 'WIN') file = winSoundFile;
        else if (type === 'TICK') file = TICK_SOUND_URL;
        else if (type === 'START') file = startSoundFile;

        if (file) {
            const audio = new Audio(file);
            audio.volume = 0.6;
            audio.play().catch(e => console.warn("Audio play prevented:", e));

            if (type === 'CORRECT') {
                setTimeout(() => {
                    audio.pause();
                    audio.currentTime = 0;
                }, 1500);
            }
        }
    };
    
    // --- 1. AUTO-START MODO OLÍMPICO y ENLACE DIRECTO ---
    useEffect(() => {
        if (recurso && fase === 'SETUP') {
            if (modoOlimpico) iniciar(false, hojaOlimpica || 'General');
            else if (autoStart) iniciar(false, hojaInicial || 'General');
        }
    }, [modoOlimpico, autoStart, recurso, fase]);

    // --- 2. INTERCEPTOR FINAL MODO OLÍMPICO ---
   
   useEffect(() => {
    if (fase === 'FIN' && modoOlimpico && !modoDuelo) {
        // Ya se llama desde gestionarCambioTurno, esto es solo seguridad
    }
}, [fase, modoOlimpico]);
    // --- GENERADOR DE ROSCOS ---
    const generarRoscos = (duelo, hoja) => {
        const abecedario = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

        let poolTotal = [];
        if (hoja === 'General') {
            recurso.hojas.forEach(h => poolTotal.push(...h.preguntas));
        } else {
            const hObj = recurso.hojas.find(h => h.nombreHoja === hoja);
            if (hObj) poolTotal = [...hObj.preguntas];
        }

        const sacos = {};
        poolTotal.forEach(p => {
            const l = p.letra ? p.letra.toUpperCase() : '?';
            if (!sacos[l]) sacos[l] = [];
            if (!p._tempId) p._tempId = Math.random().toString(36);
            sacos[l].push(p);
        });

        const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

        const rosco1 = [];
        const usadosJ1 = {};

        for (let i = 0; i < abecedario.length; i++) {
            const letra = abecedario[i];
            if (sacos[letra] && sacos[letra].length > 0) {
                const p = pickRandom(sacos[letra]);
                rosco1.push({ ...p, estado: null });
                usadosJ1[letra] = p._tempId;
            }
        }

        let rosco2 = [];
        if (duelo) {
            for (let i = 0; i < abecedario.length; i++) {
                const letra = abecedario[i];
                if (sacos[letra] && sacos[letra].length > 0) {
                    const disponibles = sacos[letra].filter(p => p._tempId !== usadosJ1[letra]);
                    if (disponibles.length > 0) rosco2.push({ ...pickRandom(disponibles), estado: null });
                    else rosco2.push({ ...pickRandom(sacos[letra]), estado: null });
                }
            }
        }

        return { rosco1, rosco2 };
    };

    const iniciar = async (duelo, hoja) => {
        setModoDuelo(duelo);
        setHojaSeleccionada(hoja);

        const { rosco1, rosco2 } = generarRoscos(duelo, hoja);
        const tiempo = (modoOlimpico && tiempoOlimpico) ? tiempoOlimpico : (parseInt(recurso.config?.tiempoTotal) || 150);

        // Nombre del jugador 1 (Usuario o Invitado)
        const nombreP1 = esInvitado ? "Invitado" : (usuario.displayName || "Jugador 1");

        if (duelo) {
            setJugadores([
                { nombre: 'AZUL', color: '#273c75', rosco: rosco1, aciertos: 0, fallos: 0, indice: 0, tiempo, terminado: false },
                { nombre: 'NARANJA', color: '#e67e22', rosco: rosco2, aciertos: 0, fallos: 0, indice: 0, tiempo, terminado: false }
            ]);
        } else {
            setJugadores([
                { nombre: nombreP1, color: '#273c75', rosco: rosco1, aciertos: 0, fallos: 0, indice: 0, tiempo, terminado: false }
            ]);
        }
        setTurno(0);
        // CAMBIO: Ir a cuenta atrás antes de JUEGO

        try {
            const refR = doc(db, 'resources', recurso.id);
            await updateDoc(refR, { playCount: increment(1) });
        } catch (e) { /* sin permisos si es invitado, ignorar */ }


        setFase('COUNTDOWN');
    };

    return (
        <div className="game-wrapper">
            <style>{STYLES}</style>

            {fase === 'SETUP' && !verRanking && (
                <PantallaSetup recurso={recurso} onStart={iniciar} onRanking={() => setVerRanking(true)} onExit={alTerminar} />
            )}

            {verRanking && (
                <PantallaRanking recurso={recurso} usuario={usuario} onBack={() => setVerRanking(false)} />
            )}

            {/* FASE CUENTA ATRÁS */}
            {fase === 'COUNTDOWN' && (
                <PantallaCuentaAtras
                    hoja={hojaSeleccionada}
                    profesor={recurso.profesorNombre || recurso.nombreProfesor || "Tu Profesor"}
                    instrucciones={recurso.instrucciones} // Instrucciones
                    playSound={playSound}
                    onFinished={() => setFase('JUEGO')}
                />
            )}

            {fase === 'JUEGO' && (
                <Tablero
                recurso={recurso}
                hoja={hojaSeleccionada}
                jugadores={jugadores}
                setJugadores={setJugadores}
                turno={turno}
                setTurno={setTurno}
                modoDuelo={modoDuelo}
                playSound={playSound}
                onFinish={() => setFase('FIN')}
                modoOlimpico={modoOlimpico}
                onOlimpicoFinish={onOlimpicoFinish}
            />
            )}

            {fase === 'FIN' && (
                <PantallaFin
                    jugadores={jugadores}
                    recurso={recurso}
                    hoja={hojaSeleccionada}
                    usuario={usuario}
                    modoDuelo={modoDuelo}
                    modoOlimpico={modoOlimpico}
                    esInvitado={esInvitado}
                    playSound={playSound}
                    onExit={alTerminar}
                />
            )}
        </div>
    );
}

// --- PANTALLAS AUXILIARES ---
const PantallaSetup = ({ recurso, onStart, onRanking, onExit }) => {
    const [hoja, setHoja] = useState('General');
    const [copiado, setCopiado] = useState(false);
    const hojasDisponibles = recurso.hojas ? recurso.hojas.map(h => h.nombreHoja) : [];

    const copiarEnlace = () => {
        const url = `${window.location.origin}/?r=${recurso.id}&h=${encodeURIComponent(hoja)}`;
        navigator.clipboard.writeText(url).then(() => {
            setCopiado(true);
            setTimeout(() => setCopiado(false), 2500);
        });
    };

    return (
        <div className="card-menu">
            <h1 style={{ color: '#f1c40f', fontFamily: 'sans-serif', margin: 0 }}>Pasapalabra</h1>
            <h2 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '30px', fontWeight: 'normal' }}>{recurso.titulo}</h2>
            {hojasDisponibles.length > 0 && (
                <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#ccc', fontWeight: 'bold' }}>Selecciona Modalidad:</label>
                    <select value={hoja} onChange={e => setHoja(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: 'none', fontSize: '1rem' }}>
                        <option value="General">General (Mezcla)</option>
                        {hojasDisponibles.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                </div>
            )}
            <button className="btn-primary" onClick={() => onStart(false, hoja)}>👤 1 JUGADOR</button>
            <button className="btn-duel" onClick={() => onStart(true, hoja)}>⚔️ DUELO (2J)</button>
            <button className="btn-ranking" onClick={onRanking}>🏆 RANKING</button>
            <button onClick={copiarEnlace}
                style={{ width: '100%', padding: '11px', marginBottom: '12px', border: '1.5px solid rgba(255,255,255,0.25)', borderRadius: '30px', background: copiado ? 'rgba(39,174,96,0.3)' : 'rgba(255,255,255,0.08)', color: copiado ? '#2ecc71' : '#ccc', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.95rem', transition: '0.3s' }}>
                {copiado ? '✅ ¡Enlace copiado!' : '🔗 Copiar enlace directo'}
            </button>
            <BotonPantallaDual recurso={recurso} modo="PASAPALABRA" />
            <button className="btn-back" onClick={onExit}>Volver</button>
        </div>
    );
};

const PantallaRanking = ({ recurso, usuario, onBack }) => {
    const [hoja, setHoja] = useState('General');
    const [top10, setTop10] = useState([]);
    const [miMejor, setMiMejor] = useState(null);
    const [cargando, setCargando] = useState(false);
    const hojasDisponibles = recurso.hojas ? recurso.hojas.map(h => h.nombreHoja) : [];

    useEffect(() => {
        const cargar = async () => {
            setCargando(true); setTop10([]); setMiMejor(null);
            try {
                const ref = collection(db, 'ranking');
                const qTop = query(ref, where('recursoId', '==', recurso.id), where('categoria', '==', hoja), where('tipoJuego', '==', 'PASAPALABRA'), orderBy('aciertos', 'desc'), limit(10));
                const sTop = await getDocs(qTop);
                setTop10(sTop.docs.map(d => d.data()));

                if (usuario && usuario.email) {
                    const qMejor = query(ref, where('recursoId', '==', recurso.id), where('categoria', '==', hoja), where('tipoJuego', '==', 'PASAPALABRA'), where('email', '==', usuario.email), orderBy('aciertos', 'desc'), limit(1));
                    const sMejor = await getDocs(qMejor);
                    if (!sMejor.empty) setMiMejor(sMejor.docs[0].data().aciertos);
                }
            } catch (e) { console.error(e); }
            setCargando(false);
        };
        cargar();
    }, [hoja]);

    return (
        <div className="card-menu" style={{ maxWidth: '600px' }}>
            <h2 style={{ color: '#f1c40f' }}>🏆 Ranking Top 10</h2>
            <select value={hoja} onChange={e => setHoja(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '20px', borderRadius: '5px' }}>
                <option value="General">General</option>
                {hojasDisponibles.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
            <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '10px', height: '300px', overflowY: 'auto', marginBottom: '20px' }}>
                {cargando ? <p>Cargando...</p> : top10.length === 0 ? <p style={{ padding: '20px' }}>No hay puntuaciones aún.</p> : top10.map((f, i) => (
                    <div key={i} className="ranking-row"><span className="rank-pos">#{i + 1}</span><span className="rank-name">{f.jugador}</span><span className="rank-score">{f.aciertos} pts</span></div>
                ))}
            </div>
            {miMejor !== null && <div className="personal-best">Tu Mejor Puntuación: {miMejor} pts</div>}
            <button className="btn-back" onClick={onBack}>Cerrar</button>
        </div>
    );
};

// --- PANTALLA CUENTA ATRÁS (NUEVA) ---
const PantallaCuentaAtras = ({ hoja, profesor, instrucciones, playSound, onFinished }) => {
    const [count, setCount] = useState(3);
    const [texto, setTexto] = useState('3');

    useEffect(() => {
        playSound('START');
        const run = async () => {
            setTexto("3"); setCount(3); await new Promise(r => setTimeout(r, 1000));
            setTexto("2"); setCount(2); await new Promise(r => setTimeout(r, 1000));
            setTexto("1"); setCount(1); await new Promise(r => setTimeout(r, 1000));
            setTexto("¡YA!"); setCount(0); await new Promise(r => setTimeout(r, 1000));
            onFinished();
        };
        run();
    }, []);

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'radial-gradient(circle, #2f3640, #1e272e)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'white', zIndex: 9999 }}>
            <div style={{ textAlign: 'center', marginBottom: '30px', animation: 'fadeIn 1s' }}>
                <h3 style={{ fontSize: '1.2rem', color: '#aaa', margin: 0 }}>JUGANDO A</h3>
                <h1 style={{ fontSize: '2.5rem', color: '#f1c40f', margin: '10px 0' }}>{hoja}</h1>
                <h3 style={{ fontSize: '1.2rem', color: '#aaa', margin: 0 }}>de <span style={{ color: '#2ecc71' }}>{profesor}</span></h3>

                {/* INSTRUCCIONES */}
                {instrucciones && (
                    <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', maxWidth: '80%', margin: '20px auto' }}>
                        <p style={{ fontSize: '1.1rem', color: '#eee', fontStyle: 'italic' }}>"{instrucciones}"</p>
                    </div>
                )}
            </div>
            <div style={{ fontSize: '8rem', fontWeight: 'bold', color: count === 0 ? '#2ecc71' : 'white', animation: 'popIn 0.5s' }}>{texto}</div>
            <style>{`@keyframes popIn { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } } @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`}</style>
        </div>
    );
};

// --- TECLADO EN PANTALLA ---
// Para jugar en el monitor interactivo o la pizarra con el juego abierto en el ordenador:
// escribe directamente en la respuesta (no depende del foco), así que también funciona en
// cada mitad de la pantalla dual a la vez. Las teclas responden en pointerdown (con dos dedos
// a la vez, uno en cada mitad, no llega el «click»).
const FILAS_TECLADO = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
];
const CLAVE_TECLADO = 'pikt_pasapalabra_teclado';
const leerPrefTeclado = () => { try { return localStorage.getItem(CLAVE_TECLADO) === '1'; } catch { return false; } };
const guardarPrefTeclado = (v) => { try { localStorage.setItem(CLAVE_TECLADO, v ? '1' : '0'); } catch { /* sin almacenamiento */ } };

function TecladoPasapalabra({ color, bloqueado, onLetra, onBorrar, onEnviar, onPasar, onOcultar, refTeclado }) {
    const pulsar = (fn) => (e) => { e.preventDefault(); e.stopPropagation(); if (!bloqueado) fn(); };
    const tecla = { flex: 1, minWidth: 0, height: 'clamp(40px, 6.2vh, 58px)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: 'clamp(1rem, 2.4vh, 1.35rem)', fontWeight: 800, cursor: 'pointer', touchAction: 'none', userSelect: 'none', padding: 0 };
    return (
        <div ref={refTeclado} onPointerDown={(e) => e.stopPropagation()}
            style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 900, background: 'rgba(15,20,25,0.96)', borderTop: `4px solid ${color}`, padding: '8px clamp(6px, 2vw, 18px) 10px', display: 'flex', flexDirection: 'column', gap: 6, touchAction: 'none', userSelect: 'none', opacity: bloqueado ? 0.5 : 1, fontFamily: "'Segoe UI', sans-serif", boxSizing: 'border-box' }}>
            <div style={{ maxWidth: 900, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {FILAS_TECLADO.map((fila, i) => (
                    <div key={i} style={{ display: 'flex', gap: 6, padding: i === 2 ? '0 4%' : 0 }}>
                        {fila.map((k) => (
                            <button key={k} type="button" tabIndex={-1} onPointerDown={pulsar(() => (k === '⌫' ? onBorrar() : onLetra(k)))}
                                style={{ ...tecla, ...(k === '⌫' ? { flex: 1.6, background: 'rgba(231,76,60,0.35)' } : null) }}>{k}</button>
                        ))}
                    </div>
                ))}
                <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" tabIndex={-1} onPointerDown={pulsar(onOcultar)} title="Ocultar el teclado"
                        style={{ ...tecla, flex: 1.2, fontSize: '0.85rem', background: 'transparent' }}>▾ Ocultar</button>
                    <button type="button" tabIndex={-1} onPointerDown={pulsar(() => onLetra(' '))} style={{ ...tecla, flex: 3, fontSize: '0.9rem' }}>espacio</button>
                    <button type="button" tabIndex={-1} onPointerDown={pulsar(onEnviar)} style={{ ...tecla, flex: 2.2, background: '#2ecc71', fontSize: 'clamp(0.85rem, 2vh, 1.05rem)' }}>✓ ENVIAR</button>
                    <button type="button" tabIndex={-1} onPointerDown={pulsar(onPasar)} style={{ ...tecla, flex: 2.6, background: '#f1c40f', color: '#111', fontSize: 'clamp(0.8rem, 2vh, 1.05rem)' }}>PASAPALABRA</button>
                </div>
            </div>
        </div>
    );
}

// --- MOTOR DEL JUEGO (Tablero) ---
const Tablero = ({ recurso, hoja, jugadores, setJugadores, turno, setTurno, modoDuelo, playSound, onFinish, modoOlimpico = false, onOlimpicoFinish = null }) => {
    const [input, setInput] = useState('');
    const [pausado, setPausado] = useState(false);
    const [datosError, setDatosError] = useState(null);
    const inputRef = useRef(null);
    const timerEndedRef = useRef(false);

    // Teclado en pantalla: en una mitad de la pantalla dual sale abierto; si no, se recuerda la elección
    const enDual = esMitadDual();
    const [teclado, setTeclado] = useState(() => enDual || leerPrefTeclado());
    const cambiarTeclado = (v) => { setTeclado(v); if (!enDual) guardarPrefTeclado(v); };
    const refTeclado = useRef(null);
    const [altoTeclado, setAltoTeclado] = useState(0);
    const [ventana, setVentana] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
    useEffect(() => {
        const alCambiar = () => setVentana({ w: window.innerWidth, h: window.innerHeight });
        window.addEventListener('resize', alCambiar);
        return () => window.removeEventListener('resize', alCambiar);
    }, []);
    useEffect(() => {
        const el = refTeclado.current;
        if (!teclado || !el) { setAltoTeclado(0); return undefined; }
        setAltoTeclado(el.offsetHeight);
        if (typeof ResizeObserver === 'undefined') return undefined;
        const ro = new ResizeObserver(() => setAltoTeclado(el.offsetHeight));
        ro.observe(el);
        return () => ro.disconnect();
    }, [teclado]);
    // El rosco (650 px) se encoge para caber entero encima del teclado
    const escalaRosco = Math.max(0.3, Math.min(1, (ventana.w - 16) / 650, (ventana.h - (teclado ? altoTeclado : 0) - 16) / 650));

    const jugador = jugadores[turno];
    const preguntaActual = jugador.rosco[jugador.indice];

    // Foco automático
    useEffect(() => {
        if (!pausado && inputRef.current) {
            setTimeout(() => inputRef.current.focus(), 50);
        }
    }, [preguntaActual, pausado, turno]);

    useEffect(() => {
        if (jugador.terminado || pausado) return;
        const interval = setInterval(() => {
            setJugadores(prev => {
                const copy = [...prev];
                const jActivo = copy[turno];

                if (!jActivo.terminado) {
                    if (jActivo.tiempo > 0) {
                        jActivo.tiempo--;
                        if (jActivo.tiempo === 10) playSound('TICK');
                    } else {
                        jActivo.terminado = true;
                        playSound('WRONG');
                        timerEndedRef.current = true;
                    }
                }
                return copy;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [turno, jugador.terminado, pausado]);

    useEffect(() => {
        if (jugador.terminado && timerEndedRef.current) {
            timerEndedRef.current = false;
            gestionarCambioTurno(jugadores, true);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [jugador.terminado]);

    const gestionarCambioTurno = (copyJugadores, forzarCambio = false) => {
        if (!modoDuelo) {
            if (copyJugadores[0].terminado) {
                if (modoOlimpico && onOlimpicoFinish) {
                    onOlimpicoFinish(copyJugadores[0].aciertos);  // ← aquí el valor es fresco
                }
                onFinish();
            }
            return;
        }
        const otro = turno === 0 ? 1 : 0;
        const esteTermino = copyJugadores[turno].terminado;
        const otroTermino = copyJugadores[otro].terminado;

        if (esteTermino && otroTermino) onFinish();
        else if (esteTermino) setTurno(otro);
        else if (forzarCambio && !otroTermino) setTurno(otro);
    };

    const procesar = (esPasapalabra) => {
        const copyJugadores = [...jugadores];
        const copyRosco = [...jugador.rosco];
        const item = copyRosco[jugador.indice];
        let acierto = false;
        let esFalloReal = false;

        if (!esPasapalabra) {
            const clean = (t) => t ? t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim() : "";
            const respUsuario = clean(input);
            const respCorrecta = clean(item.respuesta || item.correcta);
            if (!modoDuelo) registrarRespuesta({ pregunta: item.pregunta, correcta: item.respuesta || item.correcta, ok: respUsuario === respCorrecta, contenido: contenidoDeRecurso(recurso, hoja) });

            if (respUsuario === respCorrecta) {
                item.estado = 'acierto';
                copyJugadores[turno].aciertos++;
                acierto = true;
                playSound('CORRECT');
            } else {
                item.estado = 'fallo';
                copyJugadores[turno].fallos++;
                playSound('WRONG');
                esFalloReal = true;
            }
        }

        let next = jugador.indice + 1;
        let vueltas = 0;
        while (vueltas < 2) {
            if (next >= copyRosco.length) { next = 0; vueltas++; }
            if (copyRosco[next].estado === null) break;
            next++;
        }

        if (copyRosco.every(p => p.estado !== null)) copyJugadores[turno].terminado = true;
        else copyJugadores[turno].indice = next;

        copyJugadores[turno].rosco = copyRosco;
        setJugadores(copyJugadores);
        setInput('');

        if (esFalloReal) {
            setPausado(true);
            const textoCorrecto = item.respuesta || item.correcta || item.solucion || "ERROR EN DATOS";
            setDatosError({ correcta: textoCorrecto });
        } else {
            const deboCambiar = esPasapalabra || !acierto;
            gestionarCambioTurno(copyJugadores, deboCambiar);
        }
    };

    const cerrarModalError = () => {
        setPausado(false);
        setDatosError(null);
        gestionarCambioTurno(jugadores, true);
    };

    return (
        <>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: teclado ? altoTeclado : 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div id="game-container" className={turno === 1 ? 'p2-active' : ''} style={{ transform: `scale(${escalaRosco})`, flexShrink: 0 }}>
                <ul id="rosco">
                    {jugador.rosco.map((p, i) => {
                        const angulo = (i * (2 * Math.PI / jugador.rosco.length)) - (Math.PI / 2);
                        const left = (275 + 270 * Math.cos(angulo) - 21) + "px";
                        const top = (275 + 270 * Math.sin(angulo) - 21) + "px";
                        let c = 'letra-circulo';
                        if (p.estado === 'acierto') c += ' acierto';
                        if (p.estado === 'fallo') c += ' fallo';
                        if (i === jugador.indice && !jugador.terminado) c += ' actual';
                        return <li key={i} className={c} style={{ left, top }}>{p.letra}</li>;
                    })}
                </ul>
                <div id="panel-central">
                    {modoDuelo && (
                        <div id="marcador-dual">
                            <div className={`ficha ${turno === 0 ? 'activa' : ''}`} style={{ background: '#273c75' }}>AZUL: {jugadores[0].aciertos}</div>
                            <div className={`ficha ${turno === 1 ? 'activa' : ''}`} style={{ background: '#e67e22' }}>NARANJA: {jugadores[1].aciertos}</div>
                        </div>
                    )}
                    <div id="timer" className={jugador.tiempo <= 10 ? 'timer-warning' : ''}>{jugador.tiempo}</div>
                    <h2 id="letra-grande">{preguntaActual.letra}</h2>
                    <div id="pregunta-box" style={factorLetra(preguntaActual.pregunta, 150, 0.7) < 1 ? { fontSize: letraAjustada('1.1rem', preguntaActual.pregunta, 150, 0.7), height: 115, lineHeight: 1.3 } : undefined}>{preguntaActual.pregunta}</div>

                    <input
                        ref={inputRef}
                        id="respuesta-usuario"
                        autoComplete="off"
                        placeholder="Respuesta..."
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && !pausado && procesar(false)}
                        autoFocus
                        disabled={pausado}
                        inputMode={teclado ? 'none' : undefined}
                        data-teclado-propio="1"
                    />

                    <div className="controles">
                        <button className="btn-ok" onClick={() => procesar(false)} disabled={pausado}>ENVIAR</button>
                        <button className="btn-pasa" onClick={() => procesar(true)} disabled={pausado}>PASAPALABRA</button>
                    </div>
                </div>
            </div>
            </div>

            {teclado ? (
                <TecladoPasapalabra
                    refTeclado={refTeclado}
                    color={modoDuelo && turno === 1 ? '#e67e22' : '#3498db'}
                    bloqueado={pausado || jugador.terminado}
                    onLetra={(k) => setInput((v) => v + k.toLowerCase())}
                    onBorrar={() => setInput((v) => v.slice(0, -1))}
                    onEnviar={() => procesar(false)}
                    onPasar={() => procesar(true)}
                    onOcultar={() => cambiarTeclado(false)}
                />
            ) : (
                <button type="button" tabIndex={-1} title="Mostrar el teclado en pantalla"
                    onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); cambiarTeclado(true); }}
                    style={{ position: 'fixed', right: 14, bottom: 14, zIndex: 900, padding: '10px 16px', borderRadius: 30, border: '2px solid rgba(255,255,255,0.35)', background: 'rgba(15,20,25,0.85)', color: 'white', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', touchAction: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.4)' }}>
                    ⌨️ Teclado
                </button>
            )}

            {/* MODAL ERROR NEÓN */}
            {pausado && datosError && (
                <div className="modal-overlay">
                    <div className="neon-card">
                        <div className="neon-title">¡INCORRECTO!</div>
                        <div className="neon-answer-label">La respuesta correcta era:</div>
                        <div className="neon-answer">{datosError.correcta}</div>
                        <button className="neon-btn" onClick={cerrarModalError}>CONTINUAR</button>
                    </div>
                </div>
            )}
        </>
    );
};

// --- PANTALLA FIN ---
// --- PANTALLA FIN ---
const PantallaFin = ({ jugadores, recurso, hoja, usuario, modoDuelo, modoOlimpico, esInvitado, playSound, onExit }) => {
    const [guardando, setGuardando] = useState(false);
    const [nombreInvitado, setNombreInvitado] = useState('');
    const [mostrarEnvio, setMostrarEnvio] = useState(false);

    useEffect(() => {
        playSound('WIN');
        lanzarConfeti();
    }, []);

    const lanzarConfeti = () => {
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 3000 };
        const randomInRange = (min, max) => Math.random() * (max - min) + min;
        const interval = setInterval(function () {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);
            if (confetti) {
                confetti(Object.assign({}, defaults, { particleCount: 50, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
                confetti(Object.assign({}, defaults, { particleCount: 50, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
            }
        }, 250);
    };

    const guardar = async () => {
        if (modoDuelo) return; // En duelo no se guarda ranking

        // --- VALIDACIÓN PARA INVITADOS ---
        if (esInvitado && nombreInvitado.trim().length === 0) {
            return alert("Escribe un nombre para guardar tu puntuación.");
        }

        setGuardando(true);
        try {
            const score = jugadores[0].aciertos;
            const rankingRef = collection(db, 'ranking');

            const qBetter = query(rankingRef, where('recursoId', '==', recurso.id), where('categoria', '==', hoja), where('tipoJuego', '==', 'PASAPALABRA'), where('aciertos', '>', score));
            let rank = 1;
            try { const snapBetter = await getCountFromServer(qBetter); rank = snapBetter.data().count + 1; } catch (err) { console.warn("Index needed", err); }

            let medallaCalc = '';
            if (rank === 1) medallaCalc = '🥇';
            if (rank === 2) medallaCalc = '🥈';
            if (rank === 3) medallaCalc = '🥉';

            const emailGuardar = esInvitado ? 'invitado' : usuario.email;
            const nombreGuardar = esInvitado ? nombreInvitado : (usuario.displayName || "Anónimo");

            if (esInvitado) {
                // INVITADOS: Siempre crean un registro nuevo
                await addDoc(rankingRef, {
                    recursoId: recurso.id, recursoTitulo: recurso.titulo, tipoJuego: 'PASAPALABRA', juego: 'Pasapalabra', categoria: hoja,
                    email: 'invitado', jugador: nombreGuardar, aciertos: score, fecha: new Date(), medalla: medallaCalc
                });
                alert(`¡Puntuación Guardada como ${nombreGuardar}! Estás en la posición #${rank} 🚀`);
            } else {
                // REGISTRADOS: Buscan su registro anterior para actualizarlo
                const q = query(rankingRef, where('recursoId', '==', recurso.id), where('categoria', '==', hoja), where('email', '==', usuario.email), where('tipoJuego', '==', 'PASAPALABRA'));
                const snap = await getDocs(q);

                if (!snap.empty) {
                    const docExistente = snap.docs[0];
                    if (score > docExistente.data().aciertos) {
                        await updateDoc(doc(db, 'ranking', docExistente.id), { aciertos: score, fecha: new Date(), medalla: medallaCalc, recursoTitulo: recurso.titulo });
                        alert(`¡Nuevo Récord Personal! Estás en la posición #${rank} 🏆`);
                    } else alert(`No has superado tu récord. Posición actual: #${rank}`);
                } else {
                    await addDoc(rankingRef, {
                        recursoId: recurso.id, recursoTitulo: recurso.titulo, tipoJuego: 'PASAPALABRA', juego: 'Pasapalabra', categoria: hoja,
                        email: usuario.email, jugador: nombreGuardar, aciertos: score, fecha: new Date(), medalla: medallaCalc
                    });
                    alert(`Puntuación Guardada. Estás en la posición #${rank} 🚀`);
                }
            }
            guardarRegistroLocal('PASAPALABRA', {
                titulo: recurso.titulo, aciertos: score,
                intentos: score + (jugadores[0].fallos || 0),
                nombre: nombreGuardar, via: 'ranking',
            });
            onExit();
        } catch (e) { console.error(e); alert("Error guardando."); setGuardando(false); }
    };

    let mensajeGanador = "";
    let colorGanador = "white";
    if (modoDuelo) {
        const p1 = jugadores[0].aciertos;
        const p2 = jugadores[1].aciertos;
        if (p1 > p2) { mensajeGanador = "🏆 ¡GANA EL EQUIPO AZUL!"; colorGanador = "#273c75"; }
        else if (p2 > p1) { mensajeGanador = "🏆 ¡GANA EL EQUIPO NARANJA!"; colorGanador = "#e67e22"; }
        else { mensajeGanador = "🤝 ¡EMPATE!"; colorGanador = "#f1c40f"; }
    }

    return (
        <div className="card-menu">
            <h1 style={{ fontSize: '3rem', margin: '0 0 20px 0' }}>¡JUEGO TERMINADO!</h1>

            {modoDuelo && (
                <div style={{ background: 'rgba(255,255,255,0.1)', padding: '20px', borderRadius: '15px', marginBottom: '20px', border: `2px solid ${colorGanador}` }}>
                    <h2 className="winner-title" style={{ color: colorGanador }}>{mensajeGanador}</h2>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '20px' }}>
                {jugadores.map((j, i) => (
                    <div key={i} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: j.color }}>{j.nombre}</div>
                        <div style={{ fontSize: '3rem', fontWeight: 'bold', textShadow: `0 0 20px ${j.color}` }}>{j.aciertos}</div>
                        <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>Aciertos</div>
                    </div>
                ))}
            </div>

            {/* ZONA DE GUARDADO PARA UN JUGADOR (Registrado o Invitado) */}
            {!modoDuelo && (
                <>
                    {esInvitado ? (
                        <div style={{ margin: '20px 0', padding: '15px', background: 'rgba(255,255,255,0.1)', borderRadius: '15px' }}>
                            <p style={{ color: '#eee', marginBottom: '10px' }}>Introduce tu nombre para el ranking:</p>
                            <input
                                type="text"
                                placeholder="Tu Nombre"
                                value={nombreInvitado}
                                onChange={(e) => setNombreInvitado(e.target.value)}
                                maxLength={15}
                                style={{ padding: '10px', borderRadius: '5px', border: 'none', width: '80%', textAlign: 'center', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '15px' }}
                            />
                            <button className="btn-primary" onClick={guardar} disabled={guardando}>
                                {guardando ? 'Guardando...' : '💾 GUARDAR EN RANKING'}
                            </button>
                        </div>
                    ) : (
                            <button className="btn-primary" onClick={guardar} disabled={guardando}>
                                {guardando ? 'Procesando...' : '💾 GUARDAR RESULTADO'}
                            </button>
                        )}
                </>
            )}

            {/* Enviar al profesor — solo modo individual (no duelo, no olímpico) */}
            {!modoDuelo && !modoOlimpico && (
                <button className="btn-primary"
                    style={{ background: 'linear-gradient(135deg,#27ae60,#2ecc71)', marginTop: 6 }}
                    onClick={() => setMostrarEnvio(true)}>
                    📤 Enviar al profesor
                </button>
            )}

            <button className="btn-back" onClick={onExit}>
                {modoDuelo ? 'Salir' : 'Salir sin guardar'}
            </button>

            {mostrarEnvio && (
                <ModalEnviarProfe
                    datos={{ recursoId: recurso.id, recursoTitulo: recurso.titulo, hoja, aciertos: jugadores[0].aciertos, fallos: jugadores[0].fallos }}
                    onClose={() => setMostrarEnvio(false)}
                />
            )}
        </div>
    );
};