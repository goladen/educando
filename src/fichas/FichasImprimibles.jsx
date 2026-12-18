import { generarPdfBloques } from '../utils/pdfBloques';
import { useCabeceraPdf } from '../cabeceraPdf/cabeceraPdf';
import CabeceraHtml from '../cabeceraPdf/CabeceraHtml';
import BotonCabecera from '../cabeceraPdf/BotonCabecera';
import React, { useState, useEffect, useLayoutEffect, useRef, createContext, useContext } from 'react';
import { db, auth } from '../firebase';
import { collection, doc, setDoc, getDoc, getDocs, deleteDoc, query, where, limit } from 'firebase/firestore';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { sonidoCorrecto, sonidoIncorrecto, despertarAudio } from '../utils/sonidosFeedback';
import Encajar from './Encajar';
import { OrigenFichasCtx, guardarPendiente, leerPendiente, borrarPendiente, enviarConCodigo, ModalGuardarSinSesion } from './guardarFichaSinSesion';

// ─────────────────────────────────────────────────────────────────────────────
//  FICHAS IMPRIMIBLES (motor común) — el profesor compone una ficha con
//  ejercicios de distintos tipos (cada uno con N apartados), la descarga en PDF
//  para imprimir (alumno + solucionario), la corrige en el monitor (modo
//  pizarra), la guarda en su cuenta de Google y la comparte con un enlace.
//  Lo propio de cada materia va en un «motor» (prop `motor`):
//    fichas/motorFracciones.jsx (FichasFracciones) · fichas/motorCalculo.jsx (FichasCalculo)
//  motor = { coleccion, ruta, nombre, tituloFicha, emoji, volver, tipos, titulos,
//            ejercicioInicial, ejercicioNuevo, layout(ej), generarApartados(ej, n, existentes),
//            maxApartados(ej), usaNivel(tipo), categorias?(tipo), esTexto(ap), sizeHoja?(ap),
//            Enunciado, Solucion, pasosMax(ap), marcaEnunciado?(ap, vis), RespuestaInline?, Revelado?, respuestas?(ap),
//            PizarraApartado?({ ap, size, zoom, vis, max, fijar }) → si existe, sustituye a todo el
//            contenido del apartado en el modo pizarra (el motor pinta su propia actividad) }
// ─────────────────────────────────────────────────────────────────────────────

export const LETRAS = 'abcdefghijklmnopqrstuvwxyz';
export const ESPACIOS = { compacto: 0.6, normal: 1, amplio: 1.6 };

// El «motor» describe la materia (tipos, generador, cómo se pinta cada apartado…)
// (exportados para la ficha mezclada del centro de PDF: centroPdf/FichaMix.jsx)
export const MotorCtx = createContext(null);
const useMotor = () => useContext(MotorCtx);

export const barajar = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
};
const nuevaClave = () => Math.random().toString(36).slice(2, 9);
// Motores con varios temas (motor.fuentes): cada ejercicio lleva `fuente`
export const tiposDe = (motor, ej) => (motor.fuentes ? motor.fuentes[ej?.fuente]?.tipos || {} : motor.tipos);
const tituloDe = (motor, fuente, tipo) => (motor.fuentes ? motor.fuentes[fuente]?.titulos?.[tipo] : motor.titulos[tipo]) || '';
const catPorDefecto = (motor, tipo, ej) => motor.categorias?.(tipo, ej)?.[0]?.[0] || 'todos';

export const nuevoEjercicio = (motor, { fuente, tipo, nivel = 1, n = 3, catProb }) => {
    const base = { key: nuevaClave(), ...(fuente ? { fuente } : {}), tipo, nivel, n };
    const ej = { ...base, titulo: tituloDe(motor, fuente, tipo), tituloAuto: true, catProb: catProb || catPorDefecto(motor, tipo, base), apartados: [] };
    ej.n = Math.min(n, motor.maxApartados(ej));
    ej.apartados = motor.generarApartados(ej, ej.n);
    return ej;
};

// ═════════════════════════════════════════════════════════════════════════════
//  ESCRITO A MANO, PUNTUACIÓN Y NIVEL POR APARTADO
//  · Apartado a mano: { __manual: true, texto, solucion } dentro de ej.apartados.
//  · Ejercicio a mano: ej.manual = true (todos sus apartados son a mano; puede no tener).
//  · ej.puntos (ejercicio) y ej.apPuntos[i] (apartado i). ej.apNivel[i]: nivel propio del apartado.
//  · ej.seccion: título de sección que va encima del ejercicio (Parte A, Álgebra…).
//  envolverMotor(motor) hace que cualquier motor sepa pintar los apartados a mano.
// ═════════════════════════════════════════════════════════════════════════════
export const esManual = (ap) => !!ap && typeof ap === 'object' && ap.__manual === true;
export const apManual = (texto = '', solucion = '') => ({ __manual: true, texto, solucion });
export const ejercicioManual = () => ({ key: nuevaClave(), manual: true, tipo: '__manual', nivel: 1, n: 1, titulo: '', tituloAuto: false, alto: 90, apartados: [apManual()] });
const numero = (v) => (v === '' || v == null || Number.isNaN(Number(String(v).replace(',', '.'))) ? null : Number(String(v).replace(',', '.')));
const fmtNum = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
export const textoPuntos = (n, corto = false) => (n == null || n <= 0 ? '' : corto ? `${fmtNum(n)} p` : `${fmtNum(n)} ${n === 1 ? 'punto' : 'puntos'}`);
// Puntos del ejercicio: los escritos o, si no hay, la suma de sus apartados
export const puntosEjercicio = (ej) => {
    const p = numero(ej.puntos);
    if (p != null) return p;
    const ps = (ej.apPuntos || []).slice(0, ej.apartados.length).map(numero).filter((n) => n != null && n > 0);
    return ps.length ? ps.reduce((a, b) => a + b, 0) : null;
};
export const puntosApartado = (ej, i) => numero(ej.apPuntos?.[i]);

// Genera de nuevo los apartados respetando los escritos a mano y el nivel propio de cada uno
export function regenerarApartados(motor, ej) {
    if (ej.manual) return ej.apartados;
    const n = ej.n;
    const hayNiveles = (ej.apNivel || []).slice(0, n).some(Boolean);
    if (!hayNiveles && !ej.apartados.some(esManual)) return motor.generarApartados(ej, n);
    const res = [];
    for (let i = 0; i < n; i++) {
        const prev = ej.apartados[i];
        if (esManual(prev)) { res.push(prev); continue; }
        const nv = ej.apNivel?.[i];
        const [ap] = motor.generarApartados(nv ? { ...ej, nivel: nv } : ej, 1, res);
        if (ap || prev) res.push(ap || prev);
    }
    return res;
}

function TextoManual({ texto, size, color = '#2c3e50', vacio = '…' }) {
    return <div style={{ fontSize: size, color, whiteSpace: 'pre-wrap', lineHeight: 1.35, fontWeight: 600 }}>{texto?.trim() ? texto : <span style={{ color: '#bbb' }}>{vacio}</span>}</div>;
}

const motoresEnvueltos = new WeakMap();
export function envolverMotor(m) {
    if (!m || m.__envuelto) return m;
    if (motoresEnvueltos.has(m)) return motoresEnvueltos.get(m);
    const sinManual = (l) => (l ? l.filter((a) => !esManual(a)) : l);
    const w = {
        ...m,
        __envuelto: true,
        Enunciado: (p) => (esManual(p.ap) ? <TextoManual texto={p.ap.texto} size={p.size} vacio="(escribe el enunciado)" /> : <m.Enunciado {...p} />),
        Solucion: (p) => (esManual(p.ap) ? <TextoManual texto={p.ap.solucion} size={p.size} color="#1b5e20" vacio="—" /> : <m.Solucion {...p} />),
        esTexto: (ap) => esManual(ap) || m.esTexto(ap),
        sizeHoja: (ap) => (esManual(ap) ? '1.05rem' : m.sizeHoja ? m.sizeHoja(ap) : '1.3rem'),
        pasosMax: (ap) => (esManual(ap) ? 1 : m.pasosMax(ap)),
        marcaEnunciado: m.marcaEnunciado ? (ap, vis) => (esManual(ap) ? null : m.marcaEnunciado(ap, vis)) : undefined,
        RespuestaInline: m.RespuestaInline ? (p) => (esManual(p.ap) ? null : <m.RespuestaInline {...p} />) : undefined,
        Revelado: (p) => (esManual(p.ap)
            ? (p.vis >= 1 && p.ap.solucion ? <TextoManual texto={p.ap.solucion} size={p.size} color="#1b5e20" /> : null)
            : m.Revelado ? <m.Revelado {...p} /> : null),
        respuestas: m.respuestas ? (ap) => (esManual(ap) ? [] : m.respuestas(ap)) : undefined,
        PizarraApartado: m.PizarraApartado ? (p) => (esManual(p.ap)
            ? (<div>
                <TextoManual texto={p.ap.texto} size={p.size} />
                {p.vis >= 1 && p.ap.solucion && <div style={{ marginTop: 8 }}><TextoManual texto={p.ap.solucion} size={p.size} color="#1b5e20" /></div>}
                {p.ap.solucion && <button onClick={() => p.fijar(p.vis >= 1 ? 0 : 1)} style={{ marginTop: 10, padding: '7px 14px', borderRadius: 20, border: '2px solid #7b1fa2', background: 'white', color: '#7b1fa2', fontWeight: 800, cursor: 'pointer' }}>{p.vis >= 1 ? '↺ Ocultar' : '👁 Solución'}</button>}
            </div>)
            : <m.PizarraApartado {...p} />) : undefined,
        generarApartados: (ej, n, ex) => (ej.manual ? Array.from({ length: n }, () => apManual()) : m.generarApartados(ej, n, sinManual(ex))),
        layout: (ej) => (ej.manual ? { cols: ej.porLinea || 1, alto: ej.alto ?? 90 } : m.layout(ej)),
        maxApartados: (ej) => (ej.manual ? 26 : m.maxApartados(ej)),
        usaNivel: (tipo, ej) => (ej?.manual ? false : m.usaNivel(tipo, ej)),
        categorias: m.categorias ? (tipo, ej) => (ej?.manual ? null : m.categorias(tipo, ej)) : undefined,
    };
    motoresEnvueltos.set(m, w);
    return w;
}

const fichaVacia = (motor) => ({
    id: null,
    titulo: motor.tituloFicha,
    subtitulo: '',
    espacio: 'normal',
    solucionesPublicas: true, // ¿quien abre el enlace público ve las soluciones (PDF soluciones, pizarra)?
    ejercicios: [nuevoEjercicio(motor, motor.ejercicioInicial)],
});

// Ficha con los ejercicios de una colección del catálogo (números o preguntas nuevas cada vez)
const fichaDeColeccion = (motor, c) => ({
    id: null, titulo: c.titulo,
    subtitulo: `${motor.etapas?.[c.etapa]?.replace(/^\S+\s/, '') || ''} · ${c.cursos.join(', ')}`,
    espacio: 'normal', solucionesPublicas: true, etapa: c.etapa, curso: c.cursos[0],
    ejercicios: c.ejercicios.map(e => nuevoEjercicio(motor, e)),
});

// ═════════════════════════════════════════════════════════════════════════════
//  ¿CABEN LOS APARTADOS EN SUS COLUMNAS?
//  Si algún enunciado no cabe a su ancho natural en la columna (una ecuación
//  larga), el ejercicio ENTERO pasa a un apartado por línea. Solo si ni así cabe,
//  la expresión baja de línea por los signos (renderMathPartible) y, en último
//  caso, se reduce (Encajar).
// ═════════════════════════════════════════════════════════════════════════════

// Enunciado + una copia invisible a su ancho natural para poder medirla
export function EnunciadoMedido({ ap, size, marca = null }) {
    const motor = useMotor();
    return (
        <div data-enun="" style={{ flex: 1, minWidth: 0, position: 'relative' }}>
            <Encajar><motor.Enunciado ap={ap} size={size} marca={marca} /></Encajar>
            {!motor.esTexto(ap) && (
                <div data-natural="" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 'max-content', visibility: 'hidden', pointerEvents: 'none' }}>
                    <motor.Enunciado ap={ap} size={size} />
                </div>
            )}
        </div>
    );
}

// Devuelve [ref del contenedor, columnas que se usan]. reiniciar: lo que obliga a volver a medir.
// fijo: apartados por línea elegidos por el profesor (ej.porLinea: 1 | 2); sin él, automático.
export function useColumnasQueCaben(cols, reiniciar, fijo = null) {
    const ref = useRef(null);
    const [una, setUna] = useState(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useLayoutEffect(() => { setUna(false); }, reiniciar);
    useLayoutEffect(() => {
        if (fijo || una || cols <= 1 || !ref.current) return;
        const noCabe = [...ref.current.querySelectorAll('[data-enun]')].some((el) => {
            const nat = [...el.children].find((c) => c.hasAttribute('data-natural'));
            return nat && nat.offsetWidth > el.clientWidth + 2;
        });
        if (noCabe) setUna(true);
    });
    return [ref, fijo || (una ? 1 : cols)];
}

// Un ejercicio de la hoja del PDF, en bloques [data-bloque] (también la ficha mezclada)
// Barra de sección (ej.seccion) y puntuación (ej.puntos, ej.apPuntos) si las hay.
function BarraSeccion({ texto }) {
    return <div style={{ background: '#ede7f6', borderLeft: '6px solid #7b1fa2', borderRadius: 6, padding: '6px 12px', margin: '6px 0 10px', fontSize: 16, fontWeight: 900, color: '#4a148c', textTransform: 'uppercase', letterSpacing: 0.5 }}>{texto}</div>;
}
export function FilasEjercicioHoja({ ej, num = null, soluciones = false, factor = 1 }) {
    const motor = useMotor();
    const { cols: colsMotor, alto } = motor.layout(ej);
    const [ref, cols] = useColumnasQueCaben(colsMotor, [ej.apartados, colsMotor, ej.porLinea], ej.porLinea);
    const filas = [];
    for (let i = 0; i < ej.apartados.length; i += cols) filas.push(ej.apartados.slice(i, i + cols).map((ap, k) => ({ ap, idx: i + k })));
    const pts = puntosEjercicio(ej);
    const sinLetra = ej.manual && ej.apartados.length === 1;
    const cabeceraEj = (
        <>
            {ej.seccion?.trim() && <BarraSeccion texto={ej.seccion.trim()} />}
            {num != null && (
                <div style={{ fontSize: 16, fontWeight: 800, margin: '4px 0 10px', display: 'flex', gap: 10, alignItems: 'baseline' }}>
                    <span style={{ flex: 1, minWidth: 0, whiteSpace: 'pre-wrap' }}><span style={{ color: '#7b1fa2' }}>{num}.</span> {ej.titulo}</span>
                    {pts != null && pts > 0 && <span style={{ fontSize: 13, fontWeight: 700, color: '#555', whiteSpace: 'nowrap' }}>({textoPuntos(pts)})</span>}
                </div>
            )}
        </>
    );
    // Ejercicio sin apartados (escrito a mano): enunciado y hueco para responder
    if (!filas.length) return (
        <div data-bloque="fila" style={{ padding: '4px 4px 8px' }}>
            {cabeceraEj}
            {!soluciones && <div style={{ height: Math.round(alto * factor) }} />}
        </div>
    );
    return (
        <div ref={ref}>
            {filas.map((fila, fi) => (
                <div key={fi} data-bloque="fila" style={{ padding: '4px 4px 8px' }}>
                    {fi === 0 && cabeceraEj}
                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: 14 }}>
                        {fila.map(({ ap, idx }) => {
                            const pa = puntosApartado(ej, idx);
                            return (
                                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                    <div style={{ display: 'flex', alignItems: motor.esTexto(ap) ? 'flex-start' : 'stretch', gap: 8 }}>
                                        {!sinLetra && <b style={{ fontSize: 15, color: '#7b1fa2', display: 'flex', alignItems: 'center', maxHeight: 50 }}>{LETRAS[idx]})</b>}
                                        <EnunciadoMedido ap={ap} size={motor.sizeHoja ? motor.sizeHoja(ap) : '1.3rem'} />
                                        {pa != null && pa > 0 && <span style={{ fontSize: 12, fontWeight: 700, color: '#666', whiteSpace: 'nowrap', alignSelf: 'flex-start', paddingTop: 3 }}>({textoPuntos(pa, true)})</span>}
                                    </div>
                                    {soluciones
                                        ? <div style={{ paddingLeft: 22, minWidth: 0 }}><Encajar><motor.Solucion ap={ap} size="1.2rem" /></Encajar></div>
                                        : <div style={{ height: Math.round(alto * factor) }} />}
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ═════════════════════════════════════════════════════════════════════════════
//  HOJA IMPRIMIBLE (se pinta fuera de pantalla y se pasa a PDF por bloques)
// ═════════════════════════════════════════════════════════════════════════════
const HojaImprimible = React.forwardRef(({ ficha, soluciones }, ref) => {
    const motor = useMotor();
    const cabCentro = useCabeceraPdf();
    const factor = ESPACIOS[ficha.espacio] || 1;
    return (
        <div ref={ref} style={{ position: 'fixed', left: -12000, top: 0, width: 760, background: 'white', fontFamily: "'Segoe UI', Tahoma, sans-serif", color: '#2c3e50' }}>
            <div data-bloque="cabecera" style={{ padding: '6px 4px 14px' }}>
                {cabCentro && !soluciones && <div style={{ marginBottom: 12 }}><CabeceraHtml cfg={cabCentro} /></div>}
                {(soluciones || ficha.verTitulo !== false) && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '3px solid #7b1fa2', paddingBottom: 8 }}>
                    <div>
                        <div style={{ fontSize: 24, fontWeight: 900, color: '#7b1fa2' }}>{ficha.titulo || motor.tituloFicha}{soluciones ? ' — SOLUCIONES' : ''}</div>
                        {ficha.subtitulo && <div style={{ fontSize: 14, color: '#555', marginTop: 2 }}>{ficha.subtitulo}</div>}
                    </div>
                    <div style={{ fontSize: 22 }}>{motor.emoji}</div>
                </div>}
                {!soluciones && !cabCentro && (
                    <div style={{ display: 'flex', gap: 18, marginTop: 12, fontSize: 14, fontWeight: 700 }}>
                        <span style={{ flex: 3 }}>Nombre: <span style={{ display: 'inline-block', width: '70%', borderBottom: '1.5px solid #555' }}>&nbsp;</span></span>
                        <span style={{ flex: 1.3 }}>Curso: <span style={{ display: 'inline-block', width: '55%', borderBottom: '1.5px solid #555' }}>&nbsp;</span></span>
                        <span style={{ flex: 1.5 }}>Fecha: <span style={{ display: 'inline-block', width: '60%', borderBottom: '1.5px solid #555' }}>&nbsp;</span></span>
                    </div>
                )}
            </div>
            {ficha.ejercicios.map((ej, ei) => <FilasEjercicioHoja key={ej.key} ej={ej} num={ei + 1} soluciones={soluciones} factor={factor} />)}
        </div>
    );
});

// Devuelve el documento jsPDF y el nombre de archivo (quien llama decide si lo descarga o lo muestra)
const generarPdf = generarPdfBloques; // utils/pdfBloques.js (compartido con la ficha de los simuladores)

// ─── Enlace público de una ficha (pikt.es/<ruta>?ficha=ID) ──────────────────
export const urlFicha = (ruta, id) => `${window.location.origin}${ruta}?ficha=${encodeURIComponent(id)}`;
const qrUrl = (url, size) => `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}&bgcolor=ffffff&color=4a148c&margin=8`;

const ModalEnlace = ({ id, titulo, conSoluciones = true, onClose }) => {
    const [copiado, setCopiado] = useState(false);
    const motor = useMotor();
    const url = urlFicha(motor.ruta, id);
    const copiar = async () => {
        try { await navigator.clipboard.writeText(url); setCopiado(true); setTimeout(() => setCopiado(false), 1800); }
        catch { window.prompt('Copia el enlace:', url); }
    };
    const compartir = () => navigator.share?.({ title: titulo, text: motor.tituloFicha, url }).catch(() => {});
    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 12000, background: 'rgba(20,10,40,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 22, padding: '22px 22px', maxWidth: 480, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.45)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontWeight: 900, color: '#4a148c', fontSize: '1.05rem' }}>🔗 Enlace público de la ficha</span>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#888' }}>✕</button>
                </div>
                <p style={{ margin: '0 0 12px', color: '#777', fontSize: '0.86rem' }}>
                    {conSoluciones
                        ? 'Cualquiera con este enlace puede ver la ficha, descargar el PDF (también el de soluciones) y usar el modo pizarra, sin iniciar sesión.'
                        : 'Cualquiera con este enlace puede ver la ficha y descargar el PDF para el alumno, sin iniciar sesión. 🔒 Las soluciones están ocultas.'}
                </p>
                <img src={qrUrl(url, 360)} alt="Código QR de la ficha" style={{ width: 'min(60vw, 240px)', height: 'min(60vw, 240px)', borderRadius: 12, border: '1px solid #eee' }} />
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 14, background: '#f5f0fa', borderRadius: 12, padding: '8px 10px' }}>
                    <span style={{ flex: 1, fontSize: '0.8rem', color: '#555', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'left' }}>{url}</span>
                    <button onClick={copiar} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: copiado ? '#27ae60' : '#7b1fa2', color: 'white', fontWeight: 800, cursor: 'pointer', flexShrink: 0 }}>
                        {copiado ? '✅ Copiado' : '📋 Copiar'}
                    </button>
                </div>
                {navigator.share && (
                    <button onClick={compartir} style={{ marginTop: 10, padding: '9px 18px', borderRadius: 20, border: '2px solid #7b1fa2', background: 'white', color: '#7b1fa2', fontWeight: 800, cursor: 'pointer' }}>📤 Compartir</button>
                )}
            </div>
        </div>
    );
};

// ─── Visor del PDF dentro de la página ───────────────────────────────────────
const VisorPdf = ({ url, archivo, onClose }) => (
    <div style={{ position: 'fixed', inset: 0, zIndex: 12000, background: 'rgba(20,10,40,0.9)', display: 'flex', flexDirection: 'column', padding: 12, gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ color: 'white', fontWeight: 800, flex: 1, minWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>📄 {archivo}</span>
            <a href={url} download={archivo} style={{ padding: '9px 16px', borderRadius: 20, background: '#27ae60', color: 'white', fontWeight: 800, textDecoration: 'none' }}>⬇️ Descargar</a>
            <a href={url} target="_blank" rel="noopener noreferrer" style={{ padding: '9px 16px', borderRadius: 20, background: '#3498db', color: 'white', fontWeight: 800, textDecoration: 'none' }}>↗ Abrir en pestaña</a>
            <button onClick={onClose} style={{ padding: '9px 16px', borderRadius: 20, border: 'none', background: 'white', color: '#2c3e50', fontWeight: 800, cursor: 'pointer' }}>✕ Cerrar</button>
        </div>
        <iframe src={url} title={archivo} style={{ flex: 1, width: '100%', border: 'none', borderRadius: 12, background: 'white' }} />
    </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  MODO PIZARRA — corrección en el monitor interactivo
// ═════════════════════════════════════════════════════════════════════════════

// «✏️ Responder»: escribir el resultado en la pizarra y comprobarlo.
// motor.respuestas(ap) → [{ etiqueta?, tipo: 'num'|'frac'|'opcion', unidad?, opciones?, comprobar(valor) → { ok, nota? } | null }]
function ZonaRespuesta({ ap, zoom }) {
    const motor = useMotor();
    const [abierta, setAbierta] = useState(false);
    const [textos, setTextos] = useState({});
    const [res, setRes] = useState({}); // índice de la pregunta → { ok, nota }
    if (!motor.respuestas) return null;
    const items = motor.respuestas(ap);
    if (!items.length) return null; // p. ej. «pagar con billetes» no tiene un número que escribir

    const comprobar = (i, valor) => {
        const r = items[i].comprobar(valor ?? textos[i] ?? '');
        if (!r) { setRes(s => ({ ...s, [i]: { ok: false, nota: 'Escribe un número' + (items[i].tipo === 'frac' ? ' o una fracción (3/4)' : '') } })); return; }
        (r.ok ? sonidoCorrecto : sonidoIncorrecto)();
        setRes(s => ({ ...s, [i]: r }));
    };

    if (!abierta) return (
        <button onClick={() => { despertarAudio(); setAbierta(true); }}
            style={{ marginTop: 10, padding: '7px 14px', borderRadius: 20, border: '2px dashed #7b1fa2', background: '#faf6fd', color: '#7b1fa2', fontWeight: 800, cursor: 'pointer', fontSize: '0.85rem' }}>
            ✏️ Responder
        </button>
    );

    const fs = `${1.25 * zoom}rem`;
    return (
        <div style={{ marginTop: 12, background: '#f8f5fc', border: '2px solid #e1d5ee', borderRadius: 14, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {items.map((it, i) => {
                const r = res[i];
                return (
                    <div key={i}>
                        {it.etiqueta && <div style={{ fontWeight: 700, color: '#2c3e50', fontSize: `${0.95 * zoom}rem`, marginBottom: 4 }}>{i + 1}) {it.etiqueta}</div>}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            {it.tipo === 'opcion' ? (
                                it.opciones.map(o => (
                                    <button key={o} onClick={() => comprobar(i, o)}
                                        style={{ padding: '8px 20px', borderRadius: 12, border: '2px solid #7b1fa2', background: 'white', color: '#7b1fa2', fontWeight: 900, fontSize: fs, cursor: 'pointer' }}>{o}</button>
                                ))
                            ) : (
                                <>
                                    <input value={textos[i] || ''} onChange={e => { const v = e.target.value; setTextos(s => ({ ...s, [i]: v })); setRes(s => ({ ...s, [i]: undefined })); }}
                                        onKeyDown={e => e.key === 'Enter' && comprobar(i)}
                                        placeholder={it.placeholder || (it.tipo === 'frac' ? '3/4' : '?')} inputMode={it.tipo === 'frac' ? 'text' : 'decimal'}
                                        style={{ width: `${7 * zoom}em`, maxWidth: '100%', padding: '8px 10px', borderRadius: 12, border: `2px solid ${r ? (r.ok ? '#27ae60' : '#e74c3c') : '#b39ddb'}`, fontSize: fs, fontWeight: 800, textAlign: 'center', color: '#2c3e50', outline: 'none' }} />
                                    {it.unidad && <span style={{ fontWeight: 800, color: '#7f8c8d' }}>{it.unidad}</span>}
                                    <button onClick={() => comprobar(i)} style={{ padding: '9px 16px', borderRadius: 12, border: 'none', background: '#27ae60', color: 'white', fontWeight: 800, cursor: 'pointer', boxShadow: '0 3px 0 #1e8449' }}>✔ Comprobar</button>
                                </>
                            )}
                            {r && (
                                <span style={{ fontWeight: 900, fontSize: `${1.05 * zoom}rem`, color: r.ok ? '#27ae60' : r.nota ? '#e67e22' : '#e74c3c' }}>
                                    {r.ok ? '✅ ¡Correcto!' : r.nota ? `⚠️ ${r.nota}` : '❌ No es correcto'}
                                </span>
                            )}
                        </div>
                    </div>
                );
            })}
            <div>
                <button onClick={() => { setAbierta(false); setTextos({}); setRes({}); }} style={{ padding: '5px 12px', borderRadius: 16, border: '1px solid #ccc', background: 'white', color: '#888', fontWeight: 700, cursor: 'pointer', fontSize: '0.78rem' }}>✕ Cerrar</button>
            </div>
        </div>
    );
}

function Pizarra({ ficha, onSalir }) {
    const motor = useMotor();
    const [ei, setEi] = useState(0);
    const [zoom, setZoom] = useState(1);
    const [rev, setRev] = useState({}); // `${ei}-${ai}` → nº de pasos mostrados
    const ej = ficha.ejercicios[ei];
    const size = `${(2 * zoom).toFixed(2)}rem`;
    // Si algún apartado no cabe en su columna, el ejercicio va con un apartado por línea
    const [anchoVentana, setAnchoVentana] = useState(() => window.innerWidth);
    useEffect(() => {
        const r = () => setAnchoVentana(window.innerWidth);
        window.addEventListener('resize', r);
        return () => window.removeEventListener('resize', r);
    }, []);
    const [refRejilla, cols] = useColumnasQueCaben(motor.layout(ej).cols, [ei, ej.apartados, zoom, anchoVentana, ej.porLinea], ej.porLinea);

    const k = (ai) => rev[`${ei}-${ai}`] || 0;
    const fijar = (ai, v) => setRev(r => ({ ...r, [`${ei}-${ai}`]: v }));
    const todas = (mostrar) => setRev(r => {
        const n = { ...r };
        ej.apartados.forEach((ap, ai) => { n[`${ei}-${ai}`] = mostrar ? motor.pasosMax(ap) : 0; });
        return n;
    });
    const pantallaCompleta = () => {
        if (document.fullscreenElement) document.exitFullscreen?.();
        else document.documentElement.requestFullscreen?.().catch(() => {});
    };

    const btn = (color, relleno = false) => ({ padding: '9px 16px', borderRadius: 22, border: `2px solid ${color}`, background: relleno ? color : 'white', color: relleno ? 'white' : color, fontWeight: 800, cursor: 'pointer', fontSize: '0.9rem', touchAction: 'manipulation' });

    return (
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 12 }}>
                <button onClick={onSalir} style={btn('#7f8c8d')}>← Volver</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button onClick={() => setEi(i => Math.max(0, i - 1))} disabled={ei === 0} style={{ ...btn('#7b1fa2'), opacity: ei === 0 ? 0.4 : 1 }}>‹</button>
                    <span style={{ fontWeight: 900, color: '#7b1fa2' }}>Ejercicio {ei + 1} / {ficha.ejercicios.length}</span>
                    <button onClick={() => setEi(i => Math.min(ficha.ejercicios.length - 1, i + 1))} disabled={ei === ficha.ejercicios.length - 1} style={{ ...btn('#7b1fa2'), opacity: ei === ficha.ejercicios.length - 1 ? 0.4 : 1 }}>›</button>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button onClick={() => setZoom(z => Math.max(0.6, z - 0.15))} style={btn('#2c3e50')}>A−</button>
                    <button onClick={() => setZoom(z => Math.min(2, z + 0.15))} style={btn('#2c3e50')}>A+</button>
                    <button onClick={() => todas(true)} style={btn('#27ae60')}>👁 Todas</button>
                    <button onClick={() => todas(false)} style={btn('#e67e22')}>🙈 Ocultar</button>
                    <button onClick={pantallaCompleta} style={btn('#3498db')}>⛶</button>
                </div>
            </div>

            <div style={{ background: 'white', borderRadius: 18, padding: '14px 20px', marginBottom: 14, boxShadow: '0 6px 18px rgba(0,0,0,0.08)', fontSize: `${1.25 * zoom}rem`, fontWeight: 800, color: '#2c3e50' }}>
                <span style={{ color: '#7b1fa2' }}>{ei + 1}.</span> {ej.titulo}
            </div>

            <div ref={refRejilla} style={{ display: 'grid', gridTemplateColumns: cols === 1 ? 'minmax(0, 1fr)' : ej.porLinea === 2 ? 'repeat(2, minmax(0, 1fr))' : `repeat(auto-fill, minmax(${Math.round(320 * zoom)}px, 1fr))`, gap: 14 }}>
                {ej.apartados.map((ap, ai) => {
                    const max = motor.pasosMax(ap), vis = k(ai);
                    return (
                        <div key={ai} style={{ background: 'white', borderRadius: 18, padding: '16px 18px', boxShadow: '0 6px 18px rgba(0,0,0,0.08)', border: `3px solid ${vis >= max ? '#a5d6a7' : '#ede7f6'}` }}>
                            {/* Motores que llevan su propia pizarra (p. ej. Enigmic: el enigma jugable) */}
                            {motor.PizarraApartado ? (
                                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                                    {ej.apartados.length > 1 && <b style={{ fontSize: size, color: '#7b1fa2' }}>{LETRAS[ai]})</b>}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <motor.PizarraApartado ap={ap} size={size} zoom={zoom} vis={vis} max={max} fijar={(v) => fijar(ai, v)} />
                                    </div>
                                </div>
                            ) : (<>
                            <div style={{ display: 'flex', gap: 10, alignItems: motor.esTexto(ap) ? 'flex-start' : 'stretch', flexWrap: 'wrap' }}>
                                {/* La letra va a la altura de la primera línea si el enunciado ocupa varias */}
                                <b style={{ fontSize: size, color: '#7b1fa2', display: 'flex', alignItems: 'center', maxHeight: `calc(${size} * 2.4)` }}>{LETRAS[ai]})</b>
                                {/* Se ve entero, sin scroll: un apartado por línea si no cabe → bajar de línea → reducir */}
                                <EnunciadoMedido ap={ap} size={size} marca={motor.marcaEnunciado ? motor.marcaEnunciado(ap, vis) : null} />
                                {motor.RespuestaInline && <motor.RespuestaInline ap={ap} vis={vis} size={size} />}
                            </div>

                            {/* Lo que se va revelando: pasos de las combinadas, preguntas de los problemas… */}
                            {motor.Revelado && <Encajar><motor.Revelado ap={ap} vis={vis} size={size} zoom={zoom} /></Encajar>}

                            <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
                                {vis < max && (
                                    <button onClick={() => fijar(ai, vis + 1)} style={btn('#7b1fa2', true)}>
                                        {max === 1 ? '👁 Solución' : vis === 0 ? '▶ Empezar' : '▶ Siguiente paso'}
                                    </button>
                                )}
                                {max > 1 && vis < max && <button onClick={() => fijar(ai, max)} style={btn('#27ae60')}>⏩ Todo</button>}
                                {vis > 0 && <button onClick={() => fijar(ai, 0)} style={btn('#95a5a6')}>↺</button>}
                            </div>

                            {/* Escribir el resultado y comprobarlo */}
                            <ZonaRespuesta key={`${ei}-${ai}`} ap={ap} zoom={zoom} />
                            </>)}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ═════════════════════════════════════════════════════════════════════════════
//  EDITOR DE UN EJERCICIO
// ═════════════════════════════════════════════════════════════════════════════
export function EditorEjercicio({ ej, i, total, onChange, onMover, onBorrar, isMobile, etiqueta = null }) {
    const motor = useMotor();
    const tipos = tiposDe(motor, ej);
    const fuenteAct = motor.fuentes?.[ej.fuente];
    const color = ej.manual ? '#5d4037' : tipos[ej.tipo]?.color || fuenteAct?.color || '#7b1fa2';
    const maxN = motor.maxApartados(ej);
    const cats = motor.categorias ? motor.categorias(ej.tipo, ej) : null;
    const [verTemas, setVerTemas] = useState(false);
    const niveles = motor.niveles || [[1, '👶 1'], [2, '🤓 2'], [3, '🔥 3']];
    const conNivel = !ej.manual && motor.usaNivel(ej.tipo, ej);

    const cambiar = (cambios, regenerar = false) => {
        const nuevo = { ...ej, ...cambios };
        if (cambios.fuente && !cambios.tipo) nuevo.tipo = Object.keys(motor.fuentes[cambios.fuente].tipos)[0];
        if (cambios.tipo || cambios.fuente) {
            if (ej.tituloAuto) nuevo.titulo = tituloDe(motor, nuevo.fuente, nuevo.tipo);
            nuevo.catProb = catPorDefecto(motor, nuevo.tipo, nuevo);
            nuevo.apNivel = [];   // otro tipo: los niveles por apartado ya no valen
        }
        if ('nivel' in cambios) nuevo.apNivel = []; // el nivel del ejercicio vale para todos los apartados
        nuevo.n = Math.max(1, Math.min(nuevo.n, motor.maxApartados(nuevo)));
        if (regenerar) nuevo.apartados = regenerarApartados(motor, nuevo);
        onChange(nuevo);
    };
    const cambiarN = (n) => {
        const nn = Math.max(1, Math.min(maxN, n));
        const aps = nn <= ej.apartados.length ? ej.apartados.slice(0, nn) : [...ej.apartados, ...motor.generarApartados(ej, nn - ej.apartados.length, ej.apartados)];
        onChange({ ...ej, n: aps.length, apartados: aps, apNivel: (ej.apNivel || []).slice(0, nn), apPuntos: (ej.apPuntos || []).slice(0, nn) });
    };
    const generarUno = (ai, nivel) => {
        const [nuevo] = motor.generarApartados(nivel ? { ...ej, nivel } : ej, 1, ej.apartados);
        return nuevo;
    };
    const regenerarUno = (ai) => {
        const nuevo = generarUno(ai, ej.apNivel?.[ai]);
        if (!nuevo) return;
        onChange({ ...ej, apartados: ej.apartados.map((a, k) => (k === ai ? nuevo : a)) });
    };
    const nivelApartado = (ai, nivel) => {
        const apNivel = [...(ej.apNivel || [])];
        apNivel[ai] = nivel || null;
        const nuevo = generarUno(ai, nivel);
        onChange({ ...ej, apNivel, apartados: nuevo ? ej.apartados.map((a, k) => (k === ai ? nuevo : a)) : ej.apartados });
    };
    const fijarAp = (ai, ap) => onChange({ ...ej, apartados: ej.apartados.map((a, k) => (k === ai ? ap : a)) });
    const puntosAp = (ai, v) => { const apPuntos = [...(ej.apPuntos || [])]; apPuntos[ai] = v; onChange({ ...ej, apPuntos }); };
    const quitarAp = (ai) => {
        const sin = (l) => (l || []).filter((_, k) => k !== ai);
        const apartados = sin(ej.apartados);
        onChange({ ...ej, apartados, n: apartados.length, apNivel: sin(ej.apNivel), apPuntos: sin(ej.apPuntos) });
    };
    const anadirManual = () => {
        const apartados = [...ej.apartados, apManual()];
        onChange({ ...ej, apartados, n: apartados.length });
    };

    const chip = (activo, c) => ({ padding: '5px 11px', borderRadius: 18, border: `2px solid ${c}`, background: activo ? c : 'white', color: activo ? 'white' : c, fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' });
    const mini = { width: 32, height: 32, borderRadius: 10, border: '1px solid #ddd', background: 'white', cursor: 'pointer', fontWeight: 900 };
    const inputPuntos = (valor, alCambiar, titulo) => (
        <input value={valor ?? ''} onChange={(e) => alCambiar(e.target.value.replace(/[^0-9.,]/g, '').slice(0, 5))} placeholder="pts" title={titulo} inputMode="decimal"
            style={{ width: 46, padding: '5px 4px', borderRadius: 8, border: '1px solid #d7ccc8', fontSize: '0.8rem', textAlign: 'center', fontWeight: 700, flexShrink: 0, alignSelf: 'center' }} />
    );
    const ptsEj = puntosEjercicio(ej);

    // Apartado escrito a mano: enunciado + solución (para el PDF de soluciones y la pizarra)
    const filaManual = (ap, ai) => (
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <textarea value={ap.texto} onChange={(e) => fijarAp(ai, { ...ap, texto: e.target.value })} placeholder="Escribe el apartado…" rows={2}
                style={{ width: '100%', boxSizing: 'border-box', padding: '6px 8px', borderRadius: 8, border: '1px solid #d7ccc8', fontSize: '0.9rem', fontFamily: 'inherit', resize: 'vertical' }} />
            <input value={ap.solucion} onChange={(e) => fijarAp(ai, { ...ap, solucion: e.target.value })} placeholder="Solución (opcional, sale en el PDF de soluciones)"
                style={{ width: '100%', boxSizing: 'border-box', padding: '5px 8px', borderRadius: 8, border: '1px solid #c8e6c9', fontSize: '0.82rem', color: '#1b5e20' }} />
        </div>
    );

    return (
        <div>
            {ej.seccion !== undefined && ej.seccion !== null && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#ede7f6', borderLeft: '6px solid #7b1fa2', borderRadius: 10, padding: '6px 10px', marginBottom: 8 }}>
                    <span style={{ fontWeight: 900, color: '#4a148c', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>§ Sección</span>
                    <input value={ej.seccion} onChange={(e) => onChange({ ...ej, seccion: e.target.value })} placeholder="Parte A · Álgebra (sale como barra en el PDF)" maxLength={90}
                        style={{ flex: 1, minWidth: 0, padding: '6px 10px', borderRadius: 8, border: '1px solid #b39ddb', fontWeight: 800, fontSize: '0.9rem', color: '#4a148c', textTransform: 'uppercase' }} />
                    <button onClick={() => { const n = { ...ej }; delete n.seccion; onChange(n); }} title="Quitar la sección" style={{ ...mini, width: 28, height: 28, color: '#e74c3c' }}>✕</button>
                </div>
            )}
        <div style={{ background: 'white', borderRadius: 18, padding: isMobile ? '12px 10px' : '16px 18px', boxShadow: '0 6px 16px rgba(0,0,0,0.07)', borderLeft: `6px solid ${color}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 900, color, fontSize: '1.1rem' }}>{etiqueta || `Ejercicio ${i + 1}`}{ej.manual ? ' · ✍️ escrito a mano' : ''}</span>
                {ptsEj != null && ptsEj > 0 && <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6d4c41', background: '#efebe9', borderRadius: 12, padding: '2px 8px' }}>{textoPuntos(ptsEj)}</span>}
                <span style={{ flex: 1 }} />
                {(ej.seccion === undefined || ej.seccion === null) && <button onClick={() => onChange({ ...ej, seccion: '' })} title="Poner un título de sección encima de este ejercicio" style={{ ...mini, width: 'auto', padding: '0 10px', fontSize: '0.78rem', color: '#4a148c' }}>§ Sección</button>}
                <button onClick={() => onMover(-1)} disabled={i === 0} style={{ ...mini, opacity: i === 0 ? 0.35 : 1 }} title="Subir">↑</button>
                <button onClick={() => onMover(1)} disabled={i === total - 1} style={{ ...mini, opacity: i === total - 1 ? 0.35 : 1 }} title="Bajar">↓</button>
                <button onClick={onBorrar} style={{ ...mini, color: '#e74c3c' }} title="Eliminar ejercicio">✕</button>
            </div>

            {/* Tema (solo en motores con varios temas) */}
            {!ej.manual && motor.fuentes && Object.keys(motor.fuentes).length > 1 && (
                <div style={{ marginBottom: 10 }}>
                    <button onClick={() => setVerTemas(v => !v)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 14px', borderRadius: 14, border: `2px solid ${fuenteAct?.color || '#7b1fa2'}`, background: (fuenteAct?.color || '#7b1fa2') + '14', color: '#2c3e50', fontWeight: 900, cursor: 'pointer', fontSize: '0.92rem' }}>
                        {fuenteAct?.emoji} {fuenteAct?.nombre || 'Elige un tema'} <span style={{ color: '#888', fontWeight: 700, fontSize: '0.78rem' }}>{verTemas ? '▲ cerrar' : '▼ cambiar tema'}</span>
                    </button>
                    {verTemas && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, padding: 8, background: '#faf8fc', borderRadius: 12 }}>
                            {Object.values(motor.fuentes).map(f => (
                                <button key={f.id} onClick={() => { if (f.id !== ej.fuente) cambiar({ fuente: f.id }, true); setVerTemas(false); }}
                                    title={f.desc} style={{ ...chip(f.id === ej.fuente, f.color), fontSize: '0.8rem' }}>{f.emoji} {f.nombre}</button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {!ej.manual && (
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
                    {Object.entries(tipos).map(([k, v]) => (
                        <button key={k} onClick={() => k !== ej.tipo && cambiar({ tipo: k }, true)} style={chip(ej.tipo === k, v.color)}>{v.label}</button>
                    ))}
                </div>
            )}

            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
                {!ej.manual && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555' }}>Apartados:</span>
                        <button onClick={() => cambiarN(ej.n - 1)} style={mini}>−</button>
                        <span style={{ fontWeight: 900, fontSize: '1.1rem', minWidth: 24, textAlign: 'center' }}>{ej.n}</span>
                        <button onClick={() => cambiarN(ej.n + 1)} disabled={ej.n >= maxN} style={{ ...mini, opacity: ej.n >= maxN ? 0.35 : 1 }}>+</button>
                    </div>
                )}
                {conNivel && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555' }}>{motor.etiquetaNivel || 'Nivel:'}</span>
                        {niveles.map(([n, e]) => (
                            <button key={n} onClick={() => cambiar({ nivel: n }, true)} style={chip(ej.nivel === n && !(ej.apNivel || []).some(Boolean), '#7b1fa2')}>{e}</button>
                        ))}
                    </div>
                )}
                {cats && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                        {cats.map(([k, l]) => (
                            <button key={k} onClick={() => cambiar({ catProb: k }, true)} style={chip(ej.catProb === k, '#00897b')}>{l}</button>
                        ))}
                    </div>
                )}
                {!ej.manual && <button onClick={() => cambiar({}, true)} style={chip(false, '#3498db')}>{motor.textoOtros || '🎲 Otros números'}</button>}
                {/* Apartados por línea en el PDF y en la pizarra. Auto: dos si caben; si alguno no cabe, uno */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }} title="Auto: si algún apartado no cabe en media línea, va uno por línea">
                    <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555' }}>Por línea:</span>
                    {[[null, 'Auto'], [1, '1'], [2, '2']].map(([v, l]) => (
                        <button key={l} onClick={() => onChange({ ...ej, porLinea: v })} style={chip((ej.porLinea || null) === v, '#5d4037')}>{l}</button>
                    ))}
                </div>
                {ej.manual && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555' }}>Espacio para responder:</span>
                        {[[30, 'Poco'], [90, 'Normal'], [180, 'Mucho'], [320, 'Media hoja']].map(([v, l]) => (
                            <button key={v} onClick={() => onChange({ ...ej, alto: v })} style={chip((ej.alto ?? 90) === v, '#5d4037')}>{l}</button>
                        ))}
                    </div>
                )}
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 10 }}>
                <textarea value={ej.titulo} onChange={e => onChange({ ...ej, titulo: e.target.value, tituloAuto: false })}
                    placeholder={ej.manual ? 'Escribe el enunciado del ejercicio' : 'Enunciado del ejercicio'} rows={ej.manual ? 2 : 1}
                    style={{ flex: 1, minWidth: 0, boxSizing: 'border-box', padding: '9px 12px', borderRadius: 10, border: '2px solid #e1d5ee', fontSize: '0.92rem', fontWeight: 700, color: '#2c3e50', fontFamily: 'inherit', resize: 'vertical' }} />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#6d4c41' }}>Puntos</span>
                    {inputPuntos(ej.puntos, (v) => onChange({ ...ej, puntos: v }), 'Puntos del ejercicio (si lo dejas vacío, la suma de los apartados)')}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: ej.manual || (ej.porLinea || motor.layout(ej).cols) === 1 || isMobile ? 'minmax(0, 1fr)' : 'repeat(auto-fill, minmax(300px, 1fr))', gap: 8 }}>
                {ej.apartados.map((ap, ai) => {
                    const manual = esManual(ap);
                    return (
                        <div key={ai} style={{ display: 'flex', alignItems: 'stretch', gap: 6, background: manual ? '#fbf8f6' : '#faf8fc', borderRadius: 12, padding: '8px 10px', border: `1px solid ${manual ? '#d7ccc8' : '#eee'}`, flexWrap: 'wrap' }}>
                            <b style={{ color: '#7b1fa2', display: 'flex', alignItems: 'center', maxHeight: 40 }}>{LETRAS[ai]})</b>
                            {manual ? filaManual(ap, ai) : <div style={{ flex: 1, minWidth: 120, alignSelf: 'center' }}><Encajar><motor.Enunciado ap={ap} size="1.05rem" /></Encajar></div>}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                                {conNivel && (
                                    <select value={manual ? '' : (ej.apNivel?.[ai] || '')} onChange={(e) => nivelApartado(ai, e.target.value ? Number(e.target.value) || e.target.value : null)}
                                        title="Dificultad de este apartado" style={{ padding: '5px 2px', borderRadius: 8, border: '1px solid #d1c4e9', fontSize: '0.76rem', maxWidth: 92, background: ej.apNivel?.[ai] && !manual ? '#ede7f6' : 'white' }}>
                                        <option value="">{manual ? 'Nivel…' : 'Nivel ej.'}</option>
                                        {niveles.map(([n, e]) => <option key={n} value={n}>{e}</option>)}
                                    </select>
                                )}
                                {inputPuntos(ej.apPuntos?.[ai], (v) => puntosAp(ai, v), 'Puntos de este apartado')}
                                {!ej.manual && (manual
                                    ? <button onClick={() => regenerarUno(ai)} title="Volver a un apartado generado" style={{ ...mini, width: 30, height: 30 }}>🎲</button>
                                    : <>
                                        <button onClick={() => regenerarUno(ai)} title="Cambiar este apartado" style={{ ...mini, width: 30, height: 30 }}>🎲</button>
                                        <button onClick={() => fijarAp(ai, apManual())} title="Escribir este apartado a mano" style={{ ...mini, width: 30, height: 30 }}>✍️</button>
                                    </>)}
                                {(ej.manual || ej.apartados.length > 1) && <button onClick={() => quitarAp(ai)} title="Quitar este apartado" style={{ ...mini, width: 30, height: 30, color: '#e74c3c' }}>✕</button>}
                            </div>
                        </div>
                    );
                })}
            </div>
            <div style={{ marginTop: 8 }}>
                <button onClick={anadirManual} style={chip(false, '#5d4037')}>✍️ Añadir apartado escrito a mano</button>
                {ej.manual && !ej.apartados.length && <span style={{ marginLeft: 8, fontSize: '0.76rem', color: '#999' }}>Sin apartados: sale el enunciado y el espacio para responder.</span>}
            </div>
        </div>
        </div>
    );
}

// ═════════════════════════════════════════════════════════════════════════════
//  COMPONENTE PRINCIPAL
// ═════════════════════════════════════════════════════════════════════════════
export default function FichasImprimibles(props) {
    // El motor envuelto sabe pintar los apartados y ejercicios escritos a mano
    const motor = envolverMotor(props.motor);
    return <MotorCtx.Provider value={motor}><FichasApp {...props} motor={motor} /></MotorCtx.Provider>;
}

// nuevaInicial: abre directamente el editor con una ficha nueva (botón «Generar la tuya» del
// Banco de recursos); al salir del editor se vuelve a quien lo abrió (onSalir).
// coleccion: id de una colección del catálogo (desde los Temas o el generador PDF «Por temas»):
// con nuevaInicial se abre en el editor para personalizarla; sin él, en su vista lista para imprimir.
function FichasApp({ motor, isMobile, onSalir, fichaPublicaId = null, nuevaInicial = false, coleccion = null }) {
    const COLECCION = motor.coleccion;
    const soloEditor = nuevaInicial && !fichaPublicaId;
    const colInicial = coleccion && (motor.catalogo || []).find(x => x.id === coleccion);
    // Ficha que se estaba haciendo sin sesión antes de entrar con Google: se recupera y se guarda sola
    const origen = useContext(OrigenFichasCtx);
    const [pendiente] = useState(() => (fichaPublicaId ? null : leerPendiente(motor.coleccion)));
    const [sinSesion, setSinSesion] = useState(false); // ventana «Guardar la ficha» sin sesión
    const [vista, setVista] = useState(fichaPublicaId ? 'PUBLICA' : (soloEditor || pendiente) ? 'EDITOR' : 'LISTA'); // LISTA | EDITOR | PIZARRA | PUBLICA
    const [meta, setMeta] = useState(null);      // ficha pública: { uid, autor, actualizada } | { error }
    const [enlace, setEnlace] = useState(null);  // { id, titulo } → modal del enlace público
    const [visor, setVisor] = useState(null);    // { url, archivo } → visor del PDF
    const [user, setUser] = useState(() => auth.currentUser);
    const [fichas, setFichas] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [ficha, setFicha] = useState(() => (pendiente ? pendiente.ficha : soloEditor ? (colInicial ? fichaDeColeccion(motor, colInicial) : fichaVacia(motor)) : null));
    const [aviso, setAviso] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [pdf, setPdf] = useState(null); // null | 'alumno' | 'soluciones'
    const [volverA, setVolverA] = useState('LISTA');
    const hojaRef = useRef(null);

    const [authListo, setAuthListo] = useState(false);
    useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setAuthListo(true); }), []);

    // Fichas antiguas de una sola herramienta (motor.legacy): se les añade la fuente
    const conFuente = (datos, fuente) => (!fuente ? datos : {
        ...datos,
        ejercicios: (datos.ejercicios || []).map(e => ({
            ...e, fuente: e.fuente || fuente,
            apartados: (e.apartados || []).map(a => ({ ...a, fuente: a.fuente || fuente })),
        })),
    });
    const metadatos = (f) => ({
        etapa: f.etapa || null, curso: f.curso || null,
        temas: [...new Set((f.ejercicios || []).map(e => e.fuente).filter(Boolean))],
    });
    // Traslada las fichas antiguas del profesor a la colección común (mismo id, así los enlaces siguen valiendo)
    const migrarLegacy = async (u) => {
        let movidas = 0;
        for (const { coleccion, fuente } of motor.legacy || []) {
            try {
                const snap = await getDocs(query(collection(db, coleccion), where('uid', '==', u.uid)));
                for (const d of snap.docs) {
                    const viejo = d.data();
                    const datos = conFuente({ ...JSON.parse(viejo.datos), id: d.id }, fuente);
                    await setDoc(doc(db, COLECCION, d.id), { ...viejo, ...metadatos(datos), datos: JSON.stringify(datos), publica: viejo.publica !== false });
                    await deleteDoc(doc(db, coleccion, d.id)).catch(() => {});
                    movidas++;
                }
            } catch { /* colección sin permisos o vacía: se ignora */ }
        }
        return movidas;
    };

    const cargarFichas = async (u = user) => {
        if (!u) { setFichas([]); return; }
        setCargando(true);
        try {
            if (motor.legacy && await migrarLegacy(u)) cargarGaleria();
            const snap = await getDocs(query(collection(db, COLECCION), where('uid', '==', u.uid)));
            const lista = snap.docs.map(d => ({ id: d.id, ...d.data() }))
                .sort((a, b) => (b.actualizada?.toMillis?.() || 0) - (a.actualizada?.toMillis?.() || 0));
            setFichas(lista);
            // Fichas guardadas antes de existir la galería: se publican (por defecto son públicas)
            const sinCampo = lista.filter(f => f.publica === undefined);
            if (sinCampo.length) {
                await Promise.all(sinCampo.map(f => setDoc(doc(db, COLECCION, f.id), { publica: true }, { merge: true }).catch(() => {})));
                cargarGaleria();
            }
        } catch (e) { setAviso('No se pudieron cargar tus fichas: ' + e.message); }
        setCargando(false);
    };
    useEffect(() => { cargarFichas(user); }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

    // Galería pública: fichas de todos los profesores marcadas como públicas (sin sesión)
    const [galeria, setGaleria] = useState([]);
    const [cargandoGaleria, setCargandoGaleria] = useState(true);
    const [buscar, setBuscar] = useState('');
    const [filtroEtapa, setFiltroEtapa] = useState('');
    const [filtroCurso, setFiltroCurso] = useState('');
    const [filtroTema, setFiltroTema] = useState(motor.temaInicial || '');
    const [desdeGaleria, setDesdeGaleria] = useState(false);
    const cargarGaleria = async () => {
        setCargandoGaleria(true);
        try {
            const snap = await getDocs(query(collection(db, COLECCION), where('publica', '==', true), limit(300)));
            setGaleria(snap.docs.map(d => ({ id: d.id, ...d.data() }))
                .sort((a, b) => (b.actualizada?.toMillis?.() || 0) - (a.actualizada?.toMillis?.() || 0)));
        } catch (e) { setGaleria([]); console.warn('Galería de fichas:', e.message); }
        setCargandoGaleria(false);
    };
    useEffect(() => { cargarGaleria(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Abre una ficha de la galería en su vista pública (PDF, pizarra, copia…)
    const abrirPublica = (f) => {
        try {
            setFicha({ ...JSON.parse(f.datos), id: f.id });
            setMeta({ uid: f.uid, autor: f.autor, actualizada: f.actualizada });
            setDesdeGaleria(true);
            setVista('PUBLICA');
        } catch { setAviso('La ficha está dañada.'); }
    };

    // Colección lista para usar (catálogo): se genera con números nuevos
    const abrirCatalogo = (c) => {
        setFicha({ ...fichaDeColeccion(motor, c), publica: true });
        setMeta({ catalogo: true, autor: 'Pikt' });
        setDesdeGaleria(true);
        setVista('PUBLICA');
    };

    // Colección abierta desde un tema (/fichas?col=e-ecuaciones1)
    useEffect(() => {
        if (fichaPublicaId || soloEditor) return;
        const col = coleccion || new URLSearchParams(window.location.search).get('col');
        const c = col && (motor.catalogo || []).find(x => x.id === col);
        if (c) abrirCatalogo(c);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Ficha abierta desde un enlace público (?ficha=ID): no hace falta sesión.
    // Si no está en la colección común, se busca en las antiguas (motor.legacy).
    useEffect(() => {
        if (!fichaPublicaId) return;
        (async () => {
            try {
                const fuentes = [{ coleccion: COLECCION, fuente: null }, ...(motor.legacy || [])];
                for (const { coleccion, fuente } of fuentes) {
                    const snap = await getDoc(doc(db, coleccion, fichaPublicaId)).catch(() => null);
                    if (!snap?.exists()) continue;
                    const d = snap.data();
                    setFicha(conFuente({ ...JSON.parse(d.datos), id: snap.id }, fuente));
                    setMeta({ uid: d.uid, autor: d.autor, actualizada: d.actualizada });
                    return;
                }
                setMeta({ error: 'Esta ficha no existe o ha sido eliminada.' });
            } catch (e) { setMeta({ error: 'No se pudo abrir la ficha: ' + e.message }); }
        })();
    }, [fichaPublicaId]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => () => { if (visor) URL.revokeObjectURL(visor.url); }, [visor]);

    const login = async () => {
        try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(e.code)) setAviso('No se pudo iniciar sesión: ' + e.message); }
    };

    const avisar = (t) => { setAviso(t); setTimeout(() => setAviso(a => (a === t ? '' : a)), 3500); };

    // Campos del documento de una ficha (sin uid ni autor): también para enviarla con el código de profesor
    const camposDoc = (datos) => ({
        titulo: datos.titulo || motor.tituloFicha,
        solucionesPublicas: datos.solucionesPublicas !== false,
        publica: datos.publica !== false, // aparece en la galería pública de fichas
        ...(motor.fuentes ? metadatos(datos) : {}), // etapa, curso y temas para los filtros
        nEjercicios: datos.ejercicios.length,
        nApartados: datos.ejercicios.reduce((s, e) => s + e.apartados.length, 0),
        datos: JSON.stringify(datos),
    });

    // Sin sesión: entrar con Google (la ficha espera en el navegador) o enviármela con mi código
    const entrarYGuardar = async () => {
        guardarPendiente(COLECCION, origen, { ...ficha, id: null });
        setSinSesion(false);
        await login();
        // Si se cancela el login, la ficha sigue aquí; si se entra, la portada se cambia por
        // el panel del profesor y la recupera la siguiente FichasApp de esta colección
        if (!auth.currentUser) borrarPendiente();
    };
    const enviarFicha = (codigo) => enviarConCodigo({ codigo, coleccion: COLECCION, abrir: origen, campos: camposDoc({ ...ficha, id: null }) });

    const guardar = async () => {
        if (!user) { setSinSesion(true); return; }
        setGuardando(true);
        try {
            const id = ficha.id || doc(collection(db, COLECCION)).id;
            const datos = { ...ficha, id };
            const ahora = new Date();
            await setDoc(doc(db, COLECCION, id), {
                // El documento se puede leer con el enlace público: no se guarda el correo
                uid: user.uid, autor: user.displayName || 'Profesor/a',
                ...camposDoc(datos), actualizada: ahora,
                ...(ficha.id ? {} : { creada: new Date() }),
            }, { merge: true });
            setFicha(datos);
            // Índice de fichas de mis comunidades (los miembros ven las fichas de sus compañeros)
            import('./fichasComunidad').then((m) => m.indexarFicha(COLECCION, id, { autor: user.displayName || 'Profesor/a', ...camposDoc(datos), actualizada: ahora })).catch(() => {});
            avisar('✅ Ficha guardada en tu cuenta');
            if (!ficha.id) setEnlace({ id, titulo: datos.titulo, conSoluciones: datos.solucionesPublicas !== false }); // 1ª vez: ya tiene enlace público
            cargarFichas(); cargarGaleria();
        } catch (e) { setAviso('❌ No se pudo guardar: ' + e.message); }
        setGuardando(false);
    };

    // Ficha recuperada tras entrar con Google: se guarda sola. Si al final no hay sesión, se queda en el editor.
    const autoGuardada = useRef(false);
    useEffect(() => {
        if (!pendiente || autoGuardada.current || !authListo) return;
        autoGuardada.current = true;
        borrarPendiente();
        if (user) guardar();
    }, [authListo, user]); // eslint-disable-line react-hooks/exhaustive-deps

    const borrar = async (f) => {
        if (!window.confirm(`¿Eliminar la ficha «${f.titulo}»?`)) return;
        try { await deleteDoc(doc(db, COLECCION, f.id)); import('./fichasComunidad').then((m) => m.desindexarFicha(COLECCION, f.id)).catch(() => {}); cargarFichas(); cargarGaleria(); } catch (e) { setAviso('❌ ' + e.message); }
    };

    const abrir = (f, destino = 'EDITOR') => {
        try {
            const datos = JSON.parse(f.datos);
            setFicha({ ...datos, id: f.id });
            setVolverA('LISTA');
            setVista(destino);
        } catch { setAviso('La ficha guardada está dañada.'); }
    };

    // accion: 'ver' (visor en la página) | 'descargar'
    const descargar = async (modo, accion = 'ver') => {
        setPdf(modo);
        await new Promise(r => setTimeout(r, 250)); // que se pinte la hoja fuera de pantalla
        try {
            const { pdf: pdfDoc, archivo } = await generarPdf(hojaRef.current, `${ficha.titulo}${modo === 'soluciones' ? ' - soluciones' : ''}`);
            if (accion === 'descargar') pdfDoc.save(archivo);
            else setVisor({ url: URL.createObjectURL(pdfDoc.output('blob')), archivo });
        } catch (e) { setAviso('❌ Error al generar el PDF: ' + e.message); }
        setPdf(null);
    };

    // Copia de una ficha pública en la cuenta del profesor que la está viendo
    const guardarCopia = async () => {
        if (!user) { await login(); return; }
        setGuardando(true);
        try {
            const id = doc(collection(db, COLECCION)).id;
            const datos = { ...ficha, id, titulo: ficha.titulo, publica: false }; // la copia no sale en la galería hasta que su dueño lo decida
            await setDoc(doc(db, COLECCION, id), {
                uid: user.uid, autor: user.displayName || 'Profesor/a', titulo: datos.titulo,
                ...(motor.fuentes ? metadatos(datos) : {}),
                nEjercicios: datos.ejercicios.length,
                nApartados: datos.ejercicios.reduce((s, e) => s + e.apartados.length, 0),
                datos: JSON.stringify(datos), publica: false,
                creada: new Date(), actualizada: new Date(),
            });
            setFicha(datos);
            setMeta({ uid: user.uid, autor: user.displayName });
            avisar('✅ Copia guardada en tus fichas');
            cargarFichas();
            setVista('EDITOR');
        } catch (e) { setAviso('❌ No se pudo guardar la copia: ' + e.message); }
        setGuardando(false);
    };

    const actualizarEj = (i, nuevo) => setFicha(f => ({ ...f, ejercicios: f.ejercicios.map((e, k) => (k === i ? nuevo : e)) }));
    const moverEj = (i, d) => setFicha(f => {
        const ejs = [...f.ejercicios]; const j = i + d;
        if (j < 0 || j >= ejs.length) return f;
        [ejs[i], ejs[j]] = [ejs[j], ejs[i]];
        return { ...f, ejercicios: ejs };
    });
    const regenerarTodo = () => setFicha(f => ({ ...f, ejercicios: f.ejercicios.map(e => ({ ...e, apartados: regenerarApartados(motor, e) })) }));

    const puntosTotales = (ficha?.ejercicios || []).reduce((s, e) => s + (puntosEjercicio(e) || 0), 0);
    const btn = (color, relleno = true) => ({ padding: '10px 16px', borderRadius: 24, border: `2px solid ${color}`, background: relleno ? color : 'white', color: relleno ? 'white' : color, fontWeight: 800, cursor: 'pointer', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: 6 });

    const barraAviso = (
        <>
            {aviso && <div onClick={() => setAviso('')} style={{ position: 'fixed', bottom: 18, left: '50%', transform: 'translateX(-50%)', background: '#2c3e50', color: 'white', padding: '10px 18px', borderRadius: 14, fontWeight: 700, zIndex: 9999, maxWidth: '90vw', cursor: 'pointer' }}>{aviso}</div>}
            {enlace && <ModalEnlace id={enlace.id} titulo={enlace.titulo} conSoluciones={enlace.conSoluciones} onClose={() => setEnlace(null)} />}
            {visor && <VisorPdf url={visor.url} archivo={visor.archivo} onClose={() => setVisor(null)} />}
            {pdf && ficha && <HojaImprimible ref={hojaRef} ficha={ficha} soluciones={pdf === 'soluciones'} />}
            {sinSesion && <ModalGuardarSinSesion onEntrar={entrarYGuardar} onEnviar={enviarFicha} onCerrar={() => setSinSesion(false)} />}
        </>
    );

    // ── Modo pizarra ──
    if (vista === 'PIZARRA' && ficha) return (
        <>{barraAviso}<Pizarra ficha={ficha} onSalir={() => setVista(volverA)} /></>
    );

    // ── Ficha pública (abierta con el enlace) ──
    if (vista === 'PUBLICA') {
        // Desde la galería se vuelve a la lista; desde un enlace, al menú de la herramienta
        const salirPublica = () => {
            setVista('LISTA');
            if (desdeGaleria) { setDesdeGaleria(false); setFicha(null); } else onSalir();
        };
        if (!ficha) return (
            <div style={{ maxWidth: 520, margin: '40px auto', background: 'white', borderRadius: 20, padding: 24, textAlign: 'center' }}>
                {meta?.error
                    ? <><div style={{ fontSize: '2.4rem' }}>😕</div><p style={{ color: '#c0392b', fontWeight: 700 }}>{meta.error}</p></>
                    : <p style={{ color: '#7b1fa2', fontWeight: 800 }}>Cargando ficha…</p>}
                <button onClick={salirPublica} style={btn('#7f8c8d', false)}>← {motor.volver}</button>
            </div>
        );
        const esMia = user && meta?.uid === user.uid;
        const esCatalogo = !!meta?.catalogo;
        // Sin soluciones: se ocultan PDF de soluciones, pizarra y copia (el dueño lo ve todo)
        const conSol = esMia || ficha.solucionesPublicas !== false;
        const infoTipo = (ej) => {
            const t = tiposDe(motor, ej)[ej.tipo] || {};
            const f = motor.fuentes?.[ej.fuente];
            return { color: t.color || f?.color || '#7b1fa2', label: `${f ? f.emoji + ' ' : ''}${t.label || ''}` };
        };
        return (
            <div style={{ maxWidth: 760, margin: '0 auto' }}>
                {barraAviso}
                <div style={{ background: 'white', borderRadius: 20, padding: isMobile ? '18px 14px' : '24px 26px', boxShadow: '0 10px 28px rgba(0,0,0,0.08)' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#c0392b', marginBottom: 4 }}>🖨️ {motor.tituloFicha.toUpperCase()}</div>
                    <h2 style={{ margin: '0 0 4px', color: '#4a148c', fontSize: isMobile ? '1.4rem' : '1.8rem' }}>{ficha.titulo}</h2>
                    {ficha.subtitulo && <div style={{ color: '#666', marginBottom: 4 }}>{ficha.subtitulo}</div>}
                    <div style={{ fontSize: '0.8rem', color: '#999', marginBottom: 16 }}>
                        {esCatalogo
                            ? '🚀 Colección lista para usar · los números cambian cada vez que la abres'
                            : <>Creada por {meta?.autor || 'un profesor/a'}{meta?.actualizada?.toDate ? ` · ${meta.actualizada.toDate().toLocaleDateString('es-ES')}` : ''}</>}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 18 }}>
                        {ficha.ejercicios.map((ej, i) => (
                            <div key={ej.key || i} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 12px', borderRadius: 12, background: '#faf6fd', borderLeft: `5px solid ${infoTipo(ej).color}` }}>
                                <b style={{ color: '#7b1fa2' }}>{i + 1}.</b>
                                <span style={{ flex: 1, fontSize: '0.88rem', color: '#2c3e50', fontWeight: 600 }}>{ej.titulo}</span>
                                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: infoTipo(ej).color, whiteSpace: 'nowrap' }}>{infoTipo(ej).label} · {ej.apartados.length}</span>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button onClick={() => descargar('alumno')} disabled={!!pdf} style={btn('#c0392b')}>{pdf === 'alumno' ? 'Generando…' : '👁 Ver PDF'}</button>
                        <button onClick={() => descargar('alumno', 'descargar')} disabled={!!pdf} style={btn('#c0392b', false)}>⬇️ Descargar PDF</button>
                        {conSol && <button onClick={() => descargar('soluciones')} disabled={!!pdf} style={btn('#8e44ad', false)}>{pdf === 'soluciones' ? 'Generando…' : '📄 PDF soluciones'}</button>}
                        {conSol && <button onClick={() => { setVolverA('PUBLICA'); setVista('PIZARRA'); }} style={btn('#3498db')}>🖥️ Modo pizarra</button>}
                        {ficha.id && <button onClick={() => setEnlace({ id: ficha.id, titulo: ficha.titulo, conSoluciones: ficha.solucionesPublicas !== false })} style={btn('#7b1fa2', false)}>🔗 Enlace / QR</button>}
                        {esCatalogo && <button onClick={regenerarTodo} style={btn('#7b1fa2', false)}>🎲 Otros números</button>}
                    </div>
                    {esCatalogo && (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 12, paddingTop: 12, borderTop: '1px solid #eee' }}>
                            <button onClick={() => { setMeta(null); setVolverA('LISTA'); setVista('EDITOR'); }} style={btn('#27ae60')}>✏️ Personalizar y guardar</button>
                            <span style={{ width: '100%', textAlign: 'center', fontSize: '0.78rem', color: '#999' }}>Añade o quita ejercicios y apartados, cambia el título y guárdala en tu cuenta para compartirla.</span>
                        </div>
                    )}
                    {!conSol && (
                        <div style={{ textAlign: 'center', marginTop: 10, fontSize: '0.8rem', color: '#999', fontWeight: 700 }}>🔒 El autor ha compartido esta ficha sin soluciones.</div>
                    )}
                    {esMia && ficha.solucionesPublicas === false && (
                        <div style={{ textAlign: 'center', marginTop: 10, fontSize: '0.8rem', color: '#c0392b', fontWeight: 700 }}>🔒 Compartida sin soluciones: tú las ves porque es tu ficha.</div>
                    )}
                    {!esCatalogo && (esMia || conSol) && (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 12, paddingTop: 12, borderTop: '1px solid #eee' }}>
                            {esMia
                                ? <button onClick={() => setVista('EDITOR')} style={btn('#27ae60')}>✏️ Editar mi ficha</button>
                                : <button onClick={guardarCopia} disabled={guardando} style={btn('#27ae60', false)}>{guardando ? 'Guardando…' : user ? '📋 Guardar una copia en mis fichas' : '🔐 Entrar con Google para guardar una copia'}</button>}
                        </div>
                    )}
                </div>
                <div style={{ textAlign: 'center', marginTop: 14 }}>
                    <button onClick={salirPublica} style={btn('#7f8c8d', false)}>← {motor.volver}</button>
                </div>
            </div>
        );
    }

    // ── Editor ──
    if (vista === 'EDITOR' && ficha) return (
        <div style={{ maxWidth: 980, margin: '0 auto' }}>
            {barraAviso}
            {soloEditor && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
                    <button onClick={onSalir} style={btn('#7f8c8d', false)}>← Volver</button>
                    <span style={{ color: '#7b1fa2', fontWeight: 800 }}>{motor.emoji} Tu ficha nueva: elige los ejercicios y pulsa «📄 PDF alumno» (no hace falta guardarla)</span>
                </div>
            )}

            <div style={{ background: 'white', borderRadius: 18, padding: isMobile ? '12px 10px' : '16px 18px', marginBottom: 12, boxShadow: '0 6px 16px rgba(0,0,0,0.07)' }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <input value={ficha.titulo} onChange={e => setFicha(f => ({ ...f, titulo: e.target.value }))} placeholder="Título de la ficha"
                        style={{ flex: 2, minWidth: 200, padding: '10px 12px', borderRadius: 10, border: '2px solid #b39ddb', fontSize: '1.1rem', fontWeight: 900, color: '#7b1fa2' }} />
                    <input value={ficha.subtitulo} onChange={e => setFicha(f => ({ ...f, subtitulo: e.target.value }))} placeholder="Subtítulo (curso, tema…)"
                        style={{ flex: 1, minWidth: 160, padding: '10px 12px', borderRadius: 10, border: '2px solid #e1d5ee', fontSize: '0.95rem' }} />
                </div>
                {/* Etapa y curso: sirven para encontrar la ficha en la galería */}
                {motor.etapas && (
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555' }}>Etapa:</span>
                        {Object.entries(motor.etapas).map(([k, l]) => (
                            <button key={k} onClick={() => setFicha(f => ({ ...f, etapa: k, curso: motor.cursos?.[k]?.includes(f.curso) ? f.curso : '' }))}
                                style={{ padding: '5px 12px', borderRadius: 18, border: '2px solid #7b1fa2', background: ficha.etapa === k ? '#7b1fa2' : 'white', color: ficha.etapa === k ? 'white' : '#7b1fa2', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}>{l}</button>
                        ))}
                        {ficha.etapa && motor.cursos?.[ficha.etapa] && (
                            <>
                                <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555', marginLeft: 8 }}>Curso:</span>
                                {motor.cursos[ficha.etapa].map(c => (
                                    <button key={c} onClick={() => setFicha(f => ({ ...f, curso: c }))}
                                        style={{ padding: '5px 10px', borderRadius: 18, border: '2px solid #2980b9', background: ficha.curso === c ? '#2980b9' : 'white', color: ficha.curso === c ? 'white' : '#2980b9', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}>{c}</button>
                                ))}
                            </>
                        )}
                    </div>
                )}
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555' }}>En el PDF:</span>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 10, border: `2px solid ${ficha.verTitulo !== false ? '#7b1fa2' : '#cbd5e1'}`, background: ficha.verTitulo !== false ? '#f3e5f5' : 'white', fontWeight: 800, fontSize: '0.82rem', color: ficha.verTitulo !== false ? '#7b1fa2' : '#475569', cursor: 'pointer' }}>
                        <input type="checkbox" checked={ficha.verTitulo !== false} onChange={e => setFicha(f => ({ ...f, verTitulo: e.target.checked }))} style={{ width: 16, height: 16, margin: 0 }} />
                        Título «{ficha.titulo || motor.tituloFicha}»
                    </label>
                    <BotonCabecera />
                    {puntosTotales > 0 && <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#6d4c41' }}>Puntuación total: {textoPuntos(puntosTotales)}</span>}
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555' }}>Espacio para operar en la hoja:</span>
                    {[['compacto', 'Compacto'], ['normal', 'Normal'], ['amplio', 'Amplio']].map(([k, l]) => (
                        <button key={k} onClick={() => setFicha(f => ({ ...f, espacio: k }))}
                            style={{ padding: '5px 12px', borderRadius: 18, border: '2px solid #7b1fa2', background: ficha.espacio === k ? '#7b1fa2' : 'white', color: ficha.espacio === k ? 'white' : '#7b1fa2', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}>{l}</button>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555' }}>En el enlace público:</span>
                    {[[true, '✅ Con soluciones'], [false, '🔒 Sin soluciones']].map(([v, l]) => {
                        const activo = (ficha.solucionesPublicas !== false) === v;
                        return (
                            <button key={l} onClick={() => setFicha(f => ({ ...f, solucionesPublicas: v }))}
                                style={{ padding: '5px 12px', borderRadius: 18, border: `2px solid ${v ? '#27ae60' : '#c0392b'}`, background: activo ? (v ? '#27ae60' : '#c0392b') : 'white', color: activo ? 'white' : (v ? '#27ae60' : '#c0392b'), fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}>{l}</button>
                        );
                    })}
                    <span style={{ fontSize: '0.74rem', color: '#999' }}>
                        {ficha.solucionesPublicas !== false ? 'Quien abra el enlace verá el PDF de soluciones y la pizarra.' : 'Quien abra el enlace solo podrá ver y descargar la ficha del alumno.'}
                        {ficha.id ? ' Guarda para aplicar el cambio.' : ''}
                    </span>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#555' }}>Galería pública:</span>
                    {[[true, '🌍 Visible para todos'], [false, '🔗 Solo con el enlace']].map(([v, l]) => {
                        const activo = (ficha.publica !== false) === v;
                        return (
                            <button key={l} onClick={() => setFicha(f => ({ ...f, publica: v }))}
                                style={{ padding: '5px 12px', borderRadius: 18, border: '2px solid #2980b9', background: activo ? '#2980b9' : 'white', color: activo ? 'white' : '#2980b9', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}>{l}</button>
                        );
                    })}
                    <span style={{ fontSize: '0.74rem', color: '#999' }}>
                        {ficha.publica !== false ? 'Aparece en la lista de fichas compartidas, también sin iniciar sesión.' : 'No aparece en la lista: solo la abre quien tenga el enlace.'}
                    </span>
                </div>
            </div>

            {/* Acciones */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 14, position: 'sticky', top: 6, zIndex: 5, background: '#f3e5f5ee', padding: '8px 4px', borderRadius: 16 }}>
                <button onClick={guardar} disabled={guardando} style={btn('#27ae60')}>{guardando ? 'Guardando…' : '💾 Guardar'}</button>
                <button onClick={() => descargar('alumno')} disabled={!!pdf} style={btn('#c0392b')}>{pdf === 'alumno' ? 'Generando…' : '📄 PDF alumno'}</button>
                <button onClick={() => descargar('soluciones')} disabled={!!pdf} style={btn('#c0392b', false)}>{pdf === 'soluciones' ? 'Generando…' : '📄 PDF soluciones'}</button>
                <button onClick={() => { setVolverA('EDITOR'); setVista('PIZARRA'); }} style={btn('#3498db')}>🖥️ Modo pizarra</button>
                <button onClick={() => (ficha.id ? setEnlace({ id: ficha.id, titulo: ficha.titulo, conSoluciones: ficha.solucionesPublicas !== false }) : avisar('💾 Guarda la ficha primero para obtener su enlace público'))}
                    style={{ ...btn('#7b1fa2', false), opacity: ficha.id ? 1 : 0.55 }} title={ficha.id ? 'Enlace público' : 'Guarda la ficha primero'}>🔗 Enlace público</button>
                <button onClick={regenerarTodo} style={btn('#7b1fa2', false)}>🎲 Nuevos números</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {ficha.ejercicios.map((ej, i) => (
                    <EditorEjercicio key={ej.key} ej={ej} i={i} total={ficha.ejercicios.length} isMobile={isMobile}
                        onChange={n => actualizarEj(i, n)} onMover={d => moverEj(i, d)}
                        onBorrar={() => setFicha(f => ({ ...f, ejercicios: f.ejercicios.filter((_, k) => k !== i) }))} />
                ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                <button onClick={() => setFicha(f => ({ ...f, ejercicios: [...f.ejercicios, nuevoEjercicio(motor, motor.ejercicioNuevo)] }))} style={btn('#7b1fa2')}>➕ Añadir ejercicio</button>
                <button onClick={() => setFicha(f => ({ ...f, ejercicios: [...f.ejercicios, ejercicioManual()] }))} style={btn('#5d4037', false)}>✍️ Ejercicio escrito a mano</button>
                {soloEditor
                    ? <button onClick={onSalir} style={btn('#7f8c8d', false)}>← Volver</button>
                    : <button onClick={() => { cargarFichas(); setVista('LISTA'); }} style={btn('#7f8c8d', false)}>← Mis fichas</button>}
            </div>
        </div>
    );

    // ── Lista de fichas (centro de fichas: filtros, colecciones listas, galería y mis fichas) ──
    const T = buscar.trim().toLowerCase();
    const encaja = (etapa, cursos, temas, texto) =>
        (!filtroEtapa || etapa === filtroEtapa)
        && (!filtroCurso || (cursos || []).includes(filtroCurso))
        && (!filtroTema || (temas || []).includes(filtroTema))
        && (!T || texto.toLowerCase().includes(T));
    const catalogo = (motor.catalogo || []).filter(c => encaja(c.etapa, c.cursos, c.temas, `${c.titulo} ${c.desc}`));
    const compartidas = galeria.filter(f => (motor.fuentes
        ? encaja(f.etapa, f.curso ? [f.curso] : [], f.temas, `${f.titulo} ${f.autor || ''}`)
        : !T || `${f.titulo} ${f.autor || ''}`.toLowerCase().includes(T)));
    const temasVisibles = motor.fuentes && Object.keys(motor.fuentes).length > 1 ? Object.values(motor.fuentes).filter(f => !filtroEtapa || (f.etapas || []).includes(filtroEtapa)) : [];
    const chipF = (activo, c) => ({ padding: '6px 12px', borderRadius: 18, border: `2px solid ${c}`, background: activo ? c : 'white', color: activo ? 'white' : c, fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer' });
    const tarjeta = { background: 'white', borderRadius: 20, padding: '18px 16px', boxShadow: '0 10px 28px rgba(0,0,0,0.08)', marginTop: 14 };
    const emojisTemas = (temas) => (temas || []).map(t => motor.fuentes?.[t]?.emoji).filter(Boolean).join(' ');

    return (
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            {barraAviso}

            {/* Cabecera */}
            <div style={{ ...tarjeta, marginTop: 0, textAlign: 'center' }}>
                <h2 style={{ color: '#7b1fa2', margin: '0 0 6px' }}>{motor.fuentes ? '📚' : '🖨️'} {motor.nombre}</h2>
                <p style={{ color: '#777', fontSize: '0.9rem', margin: '0 auto 14px', maxWidth: 640 }}>
                    {motor.fuentes
                        ? <>1️⃣ Elige una colección lista o crea la tuya · 2️⃣ Imprime el PDF y repártelo · 3️⃣ Corrígelo en clase con el <b>modo pizarra</b>, paso a paso.</>
                        : 'Elige ejercicios de distintos tipos y cuántos apartados tiene cada uno. Descarga el PDF para imprimir y corrígelo en el monitor con el modo pizarra.'}
                </p>
                <button onClick={() => { setFicha({ ...fichaVacia(motor), ...(filtroEtapa ? { etapa: filtroEtapa } : {}), ...(filtroCurso ? { curso: filtroCurso } : {}) }); setVolverA('LISTA'); setVista('EDITOR'); }}
                    style={{ ...btn('#7b1fa2'), fontSize: '1rem', padding: '12px 22px' }}>➕ Crear una ficha nueva</button>
                <div style={{ marginTop: 12, fontSize: '0.82rem' }}>
                    {user
                        ? <span style={{ color: '#27ae60', fontWeight: 700 }}>🔐 {user.email}</span>
                        : <button onClick={login} style={{ ...btn('#4285f4', false), padding: '6px 14px', fontSize: '0.8rem' }}>🔐 Entrar con Google para guardar tus fichas</button>}
                </div>
            </div>

            {/* Mis fichas */}
            {user && (
                <div style={tarjeta}>
                    <h3 style={{ margin: '0 0 10px', color: '#7b1fa2' }}>📁 Mis fichas</h3>
                    {cargando ? <div style={{ color: '#999' }}>Cargando…</div> : fichas.length === 0 ? (
                        <div style={{ color: '#999', fontSize: '0.88rem' }}>Todavía no has guardado ninguna ficha. Abre una colección y pulsa «Personalizar y guardar», o crea una nueva.</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {fichas.map(f => (
                                <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 14, border: '1px solid #e1d5ee', background: '#fbf8fd', flexWrap: 'wrap' }}>
                                    <div style={{ flex: 1, minWidth: 160 }}>
                                        <div style={{ fontWeight: 900, color: '#2c3e50' }}>{emojisTemas(f.temas)} {f.titulo}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#999' }}>
                                            {f.etapa ? `${motor.etapas?.[f.etapa] || f.etapa}${f.curso ? ' ' + f.curso : ''} · ` : ''}{f.nEjercicios} ejercicios · {f.nApartados} apartados · {f.actualizada?.toDate ? f.actualizada.toDate().toLocaleDateString('es-ES') : ''}{f.publica === false ? ' · 🔗 solo enlace' : ''}
                                        </div>
                                    </div>
                                    <button onClick={() => abrir(f, 'EDITOR')} style={btn('#7b1fa2', false)}>✏️ Abrir</button>
                                    <button onClick={() => abrir(f, 'PIZARRA')} style={btn('#3498db')}>🖥️ Pizarra</button>
                                    <button onClick={() => setEnlace({ id: f.id, titulo: f.titulo, conSoluciones: f.solucionesPublicas !== false })} style={btn('#7b1fa2', false)} title="Enlace público">🔗</button>
                                    <button onClick={() => borrar(f)} style={btn('#e74c3c', false)} title="Eliminar">🗑️</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Filtros */}
            <div style={{ ...tarjeta, position: 'sticky', top: 6, zIndex: 4 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <input value={buscar} onChange={e => setBuscar(e.target.value)} placeholder="🔍 Buscar (título, tema, autor…)"
                        style={{ padding: '9px 14px', borderRadius: 20, border: '2px solid #e1d5ee', fontSize: '0.9rem', flex: 1, minWidth: 180 }} />
                    {motor.etapas && (
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                            <button onClick={() => { setFiltroEtapa(''); setFiltroCurso(''); }} style={chipF(!filtroEtapa, '#7b1fa2')}>Todas</button>
                            {Object.entries(motor.etapas).map(([k, l]) => (
                                <button key={k} onClick={() => { setFiltroEtapa(k); setFiltroCurso(''); if (filtroTema && !motor.fuentes[filtroTema]?.etapas?.includes(k)) setFiltroTema(''); }} style={chipF(filtroEtapa === k, '#7b1fa2')}>{l}</button>
                            ))}
                        </div>
                    )}
                </div>
                {filtroEtapa && motor.cursos?.[filtroEtapa] && (
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#555' }}>Curso:</span>
                        <button onClick={() => setFiltroCurso('')} style={chipF(!filtroCurso, '#2980b9')}>Todos</button>
                        {motor.cursos[filtroEtapa].map(c => <button key={c} onClick={() => setFiltroCurso(c)} style={chipF(filtroCurso === c, '#2980b9')}>{c}</button>)}
                    </div>
                )}
                {temasVisibles.length > 0 && (
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#555' }}>Tema:</span>
                        <button onClick={() => setFiltroTema('')} style={chipF(!filtroTema, '#16a085')}>Todos</button>
                        {temasVisibles.map(f => <button key={f.id} onClick={() => setFiltroTema(f.id === filtroTema ? '' : f.id)} title={f.desc} style={chipF(filtroTema === f.id, f.color)}>{f.emoji} {f.nombre}</button>)}
                    </div>
                )}
            </div>

            {/* Colecciones listas para usar */}
            {motor.catalogo && (
                <div style={tarjeta}>
                    <h3 style={{ margin: '0 0 4px', color: '#e67e22' }}>🚀 Colecciones listas para usar</h3>
                    <p style={{ margin: '0 0 12px', color: '#888', fontSize: '0.84rem' }}>Ábrelas, proyecta la pizarra o descarga el PDF. Los números cambian cada vez; puedes personalizarlas y guardarlas.</p>
                    {catalogo.length === 0 ? <div style={{ color: '#999', fontSize: '0.88rem', textAlign: 'center' }}>No hay colecciones con estos filtros. Prueba con otro curso o tema, o crea una ficha nueva.</div> : (
                        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(230px, 1fr))', gap: 10 }}>
                            {catalogo.map(c => (
                                <button key={c.id} onClick={() => abrirCatalogo(c)}
                                    style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 14, border: '2px solid #fde3c8', background: '#fffaf4', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    <span style={{ fontSize: '1.2rem' }}>{emojisTemas(c.temas)}</span>
                                    <span style={{ fontWeight: 900, color: '#2c3e50' }}>{c.titulo}</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#e67e22' }}>{motor.etapas?.[c.etapa]} · {c.cursos.join(', ')}</span>
                                    <span style={{ fontSize: '0.76rem', color: '#888' }}>{c.desc}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Galería pública: visible para todos, con o sin sesión */}
            <div style={tarjeta}>
                <h3 style={{ margin: '0 0 4px', color: '#2980b9' }}>🌍 Fichas compartidas por profesores</h3>
                <p style={{ margin: '0 0 12px', color: '#888', fontSize: '0.84rem' }}>Ábrelas para ver el PDF, descargarlo o corregirlas en la pizarra.</p>
                {cargandoGaleria ? <div style={{ color: '#999', textAlign: 'center' }}>Cargando…</div>
                    : !compartidas.length ? <div style={{ color: '#999', fontSize: '0.88rem', textAlign: 'center' }}>{galeria.length ? 'Ninguna ficha compartida coincide con los filtros.' : 'Todavía no hay fichas compartidas. ¡Sé el primero en compartir una!'}</div>
                    : (
                        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
                            {compartidas.map(f => (
                                <button key={f.id} onClick={() => abrirPublica(f)}
                                    style={{ textAlign: 'left', padding: '12px 14px', borderRadius: 14, border: '1px solid #d6eaf8', background: '#f7fbfe', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    <span style={{ fontWeight: 900, color: '#2c3e50' }}>{emojisTemas(f.temas) || motor.emoji} {f.titulo}</span>
                                    <span style={{ fontSize: '0.75rem', color: '#888' }}>{f.etapa ? `${motor.etapas?.[f.etapa] || ''}${f.curso ? ' ' + f.curso : ''} · ` : ''}{f.nEjercicios} ejercicios · {f.nApartados} apartados</span>
                                    <span style={{ fontSize: '0.72rem', color: '#aaa' }}>
                                        {f.autor || 'Profesor/a'}{f.actualizada?.toDate ? ` · ${f.actualizada.toDate().toLocaleDateString('es-ES')}` : ''}{f.solucionesPublicas === false ? ' · 🔒 sin soluciones' : ''}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
            </div>

            <div style={{ textAlign: 'center', marginTop: 14 }}>
                <button onClick={onSalir} style={btn('#7f8c8d', false)}>← {motor.volver || 'Menú'}</button>
            </div>
        </div>
    );
}
