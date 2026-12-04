import React, { useState, useEffect, useRef, useCallback } from 'react';
import { db } from '../firebase';
import {
    collection, query, where, getDocs, doc,
    setDoc, updateDoc, deleteDoc, serverTimestamp, FieldPath
} from 'firebase/firestore';
const cargarXLSX = () => import('xlsx'); // ~420 KB: se carga solo al leer o exportar un Excel
import InformeNotasPDF from './InformeNotasPDF';
import { normalizarGrupo, huella, guardarGrupo, ConflictoGrupo, notasOcultas } from '../utils/gruposNotas';
import {
    Users, Plus, Trash2, Edit2, Upload, Save, X,
    ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Info, Printer, Maximize2, Minimize2, Eye, EyeOff, CheckCircle, RefreshCw, Link
} from 'lucide-react';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10);
const sortAlpha = arr => [...arr].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

// ─── Modal Crear / Editar Grupo ───────────────────────────────────────────────
function ModalCrearGrupo({ profesorUid, onClose, onSaved, grupoExistente }) {
    const [nombre,         setNombre]         = useState(grupoExistente?.nombre || '');
    const [alumnos,        setAlumnos]        = useState(grupoExistente?.alumnos || []);
    const [columnas,       setColumnas]       = useState(
        (grupoExistente?.hojas?.[0]?.columnas || grupoExistente?.columnas || []).map((c, i) => ({
            num: c.num || (i + 1), oculta: false, porcentaje: null, esFormula: false, formula: '', ...c
        }))
    );
    const [celdas,         setCeldas]         = useState(
        grupoExistente?.hojas?.[0]?.celdas || grupoExistente?.celdas || {}
    );
    const [inputNombre,    setInputNombre]    = useState('');
    const [inputGrupo,     setInputGrupo]     = useState('');
    const [guardando,      setGuardando]      = useState(false);
    const [error,          setError]          = useState('');
    const [importando,     setImportando]     = useState(false);
    const [resumenImport,  setResumenImport]  = useState(null);
    const [sheetsUrl,      setSheetsUrl]      = useState('');
    const [mostrarUrl,     setMostrarUrl]     = useState(false);
    const [mostrarPegar,   setMostrarPegar]   = useState(false);
    const [textoPegar,     setTextoPegar]     = useState('');
    const [grupoPegar,     setGrupoPegar]     = useState('');
    const fileRef = useRef();

    // Si el profesor ha ordenado las filas a mano, no se reordena (los nuevos van al final)
    const ordenar = (arr) => grupoExistente?.ordenManual ? arr : sortAlpha(arr);

    const añadirManual = () => {
        const n = inputNombre.trim();
        if (!n) return;
        setAlumnos(prev => ordenar([...prev, { id: uid(), nombre: n, grupo: inputGrupo.trim() }]));
        setInputNombre(''); setInputGrupo('');
    };

    const eliminarAlumno = (id) => setAlumnos(prev => prev.filter(a => a.id !== id));

    // Añade varios nombres pegados desde una columna de hoja de cálculo (uno por línea)
    const pegarNombres = () => {
        const grupoStr = grupoPegar.trim();
        const nombres = textoPegar
            .split(/\r?\n/)
            .map(l => l.split('\t')[0].trim())   // por si pegan varias columnas, coge la primera
            .filter(Boolean);
        if (nombres.length === 0) { setError('No hay nombres que añadir.'); return; }
        setAlumnos(prev => {
            const listado = [...prev];
            nombres.forEach(nombreStr => {
                const existe = listado.some(a => a.nombre.trim().toLowerCase() === nombreStr.toLowerCase());
                if (!existe) listado.push({ id: uid(), nombre: nombreStr, grupo: grupoStr });
            });
            return ordenar(listado);
        });
        setError('');
        setResumenImport({ alumnos: nombres.length, cols: [] });
        setTextoPegar(''); setGrupoPegar(''); setMostrarPegar(false);
    };

    // ── Procesador común de filas ─────────────────────────────────────────────
    // Formato: fila 0 = cabeceras (col0=Nombre, col1=Grupo, col2+=calificaciones)
    //          filas 1+ = datos
    const procesarRows = (rows, alumnosActuales) => {
        if (!rows.length) throw new Error('El archivo está vacío.');

        const cabecera = rows[0].map(h => h?.toString().trim());
        // Detectar si la fila 0 es realmente una cabecera o son datos
        // (si col0 es un nombre con letras, asumimos cabecera)
        const tieneCabecera = isNaN(parseFloat(cabecera[0]));
        const dataRows  = tieneCabecera ? rows.slice(1) : rows;
        const colHeaders = tieneCabecera ? cabecera.slice(2).filter(Boolean) : [];

        // Crear columnas para col 2+
        const newCols = colHeaders.map(h => ({
            id: uid(), header: h,
            oculta: false, porcentaje: null, esFormula: false, formula: ''
        }));

        // Construir alumnos fusionando con existentes
        const listado = [...alumnosActuales];
        const nuevasCeldas = {};

        dataRows.forEach(r => {
            const nombreStr = r[0]?.toString().trim();
            if (!nombreStr) return;
            const grupoStr  = r[1]?.toString().trim() || '';

            // Reusar alumno existente (por nombre normalizado) o crear nuevo
            let alumno = listado.find(a =>
                a.nombre.trim().toLowerCase() === nombreStr.toLowerCase()
            );
            if (!alumno) {
                alumno = { id: uid(), nombre: nombreStr, grupo: grupoStr };
                listado.push(alumno);
            }

            // Celdas de calificación (col 2+)
            newCols.forEach((col, j) => {
                const val = r[j + 2]?.toString().trim() ?? '';
                nuevasCeldas[`${alumno.id}__${col.id}`] = val;
            });
        });

        return {
            todosAlumnos: ordenar(listado),
            newCols,
            nuevasCeldas
        };
    };

    const aplicarImport = (rows) => {
        const { todosAlumnos, newCols, nuevasCeldas } = procesarRows(rows, alumnos);
        setAlumnos(todosAlumnos);
        if (newCols.length > 0) {
            setColumnas(prev => {
                // Evitar duplicados por nombre de cabecera
                const existentes = new Set(prev.map(c => c.header.toLowerCase()));
                return [...prev, ...newCols.filter(c => !existentes.has(c.header.toLowerCase()))];
            });
            setCeldas(prev => ({ ...prev, ...nuevasCeldas }));
        }
        setResumenImport({
            alumnos: todosAlumnos.length,
            cols: newCols.map(c => c.header)
        });
    };

    const onFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (ev) => {
            try {
                const XLSX = await cargarXLSX();
                const wb = XLSX.read(ev.target.result, { type: 'binary' });
                const ws = wb.Sheets[wb.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
                aplicarImport(rows);
            } catch (err) {
                setError(err.message || 'No se pudo leer el archivo.');
            }
        };
        reader.readAsBinaryString(file);
        e.target.value = '';
    };

    // Extrae el ID de una URL de Google Sheets
    const extraerSheetId = (url) => {
        const m = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
        return m ? m[1] : null;
    };

    const importarDesdeUrl = async () => {
        const sheetId = extraerSheetId(sheetsUrl.trim());
        if (!sheetId) {
            setError('URL no válida. Pega el enlace completo de la hoja de Google Sheets.');
            return;
        }
        setImportando(true); setError(''); setResumenImport(null);
        try {
            // Exportar como CSV sin autenticación (requiere que la hoja sea pública)
            const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=xlsx&id=${sheetId}`;
            const res = await fetch(csvUrl);
            if (!res.ok) throw new Error('No se pudo acceder. Asegúrate de que la hoja está compartida como "Cualquiera con el enlace puede ver".');
            const ab = await res.arrayBuffer();
            const XLSX = await cargarXLSX();
            const wb = XLSX.read(ab, { type: 'array' });
            const ws = wb.Sheets[wb.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
            aplicarImport(rows);
            setSheetsUrl('');
            setMostrarUrl(false);
        } catch (e) {
            setError('Error: ' + e.message);
        }
        setImportando(false);
    };

    const guardar = async () => {
        if (!nombre.trim()) { setError('Escribe un nombre para el grupo.'); return; }
        if (alumnos.length === 0) { setError('Añade al menos un alumno.'); return; }
        setGuardando(true); setError('');
        try {
            const id = grupoExistente?.id || uid();
            const firstHoja = {
                id: grupoExistente?.hojas?.[0]?.id || uid(),
                nombre: grupoExistente?.hojas?.[0]?.nombre || '1ª Evaluación',
                columnas: columnas.map((c, i) => ({ num: c.num ?? (i + 1), ...c })),
                celdas
            };
            const otrasHojas = grupoExistente?.hojas?.slice(1) || [];
            const datos = {
                id,
                profesorUid,
                nombre: nombre.trim(),
                alumnos: ordenar(alumnos),
                hojas: [firstHoja, ...otrasHojas],
                fechaCreacion: grupoExistente?.fechaCreacion || serverTimestamp(),
            };
            if (grupoExistente) {
                await guardarGrupo(id, huella(grupoExistente), (tx, ref) => { tx.set(ref, datos, { merge: true }); });
            } else {
                await setDoc(doc(db, 'grupos_profesor', id), datos);
            }
            onSaved();
        } catch (e) {
            setError(e instanceof ConflictoGrupo
                ? 'No se ha guardado: este grupo ha cambiado en otra pestaña o dispositivo. Recarga la página y vuelve a editarlo.'
                : 'Error al guardar: ' + e.message);
        }
        setGuardando(false);
    };

    return (
        <div style={ms.overlay} onClick={onClose}>
            <div style={ms.panel} onClick={e => e.stopPropagation()}>
                <div style={ms.header}>
                    <h3 style={{ margin:0, color:'#2c3e50', fontSize:'1.1rem' }}>
                        {grupoExistente ? '✏️ Editar Grupo' : '➕ Crear Grupo'}
                    </h3>
                    <button onClick={onClose} style={ms.closeBtn}><X size={18}/></button>
                </div>

                <div style={{ marginBottom:16 }}>
                    <label style={ms.label}>Nombre del grupo</label>
                    <input value={nombre} onChange={e => setNombre(e.target.value)}
                        placeholder="Ej: 3º ESO A" style={ms.input}/>
                </div>

                <div style={{ marginBottom:12 }}>
                    <label style={ms.label}>Añadir alumno manualmente</label>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                        <input value={inputNombre} onChange={e => setInputNombre(e.target.value)}
                            placeholder="Nombre y apellidos" style={{ ...ms.input, flex:2, minWidth:140 }}
                            onKeyDown={e => e.key==='Enter' && añadirManual()}/>
                        <input value={inputGrupo} onChange={e => setInputGrupo(e.target.value)}
                            placeholder="Subgrupo (opcional)" style={{ ...ms.input, flex:1, minWidth:100 }}
                            onKeyDown={e => e.key==='Enter' && añadirManual()}/>
                        <button onClick={añadirManual} style={ms.btnGreen}>
                            <Plus size={16}/> Añadir
                        </button>
                    </div>
                </div>

                <div style={{ marginBottom:12 }}>
                    <button onClick={() => setMostrarPegar(v => !v)} style={ms.btnBlue}>
                        📋 Pegar lista de nombres
                    </button>
                    {mostrarPegar && (
                        <div style={{ marginTop:8 }}>
                            <div style={{ fontSize:'0.75rem', color:'#95a5a6', marginBottom:6 }}>
                                Copia una columna de nombres de tu hoja de cálculo y pégala aquí (un nombre por línea).
                            </div>
                            <textarea
                                value={textoPegar}
                                onChange={e => setTextoPegar(e.target.value)}
                                placeholder={"Ana García\nLuis Pérez\nMaría López\n…"}
                                rows={6}
                                style={{ ...ms.input, width:'100%', resize:'vertical', fontFamily:'inherit' }}
                            />
                            <div style={{ display:'flex', gap:8, marginTop:6, flexWrap:'wrap', alignItems:'center' }}>
                                <input value={grupoPegar} onChange={e => setGrupoPegar(e.target.value)}
                                    placeholder="Subgrupo para todos (opcional)"
                                    style={{ ...ms.input, flex:1, minWidth:140 }}/>
                                <button onClick={pegarNombres} style={ms.btnGreen} disabled={!textoPegar.trim()}>
                                    <Plus size={16}/> Añadir {textoPegar.split(/\r?\n/).map(l=>l.split('\t')[0].trim()).filter(Boolean).length || ''} nombres
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div style={{ marginBottom:16 }}>
                    <label style={ms.label}>O importar desde hoja de cálculo</label>
                    <div style={{ fontSize:'0.75rem', color:'#95a5a6', marginBottom:8 }}>
                        Fila 1: cabeceras · Col A: Nombre · Col B: Grupo · Col C en adelante: calificaciones
                    </div>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                        <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" style={{ display:'none' }} onChange={onFileChange}/>
                        <button onClick={() => fileRef.current.click()} style={ms.btnBlue} disabled={importando}>
                            <Upload size={15}/> Subir archivo
                        </button>
                        <button onClick={() => setMostrarUrl(v => !v)} style={ms.btnGoogle} disabled={importando}>
                            <img src="https://ssl.gstatic.com/docs/spreadsheets/favicon3.ico" width={15} height={15} style={{ borderRadius:2 }} alt=""/> Importar de Google Sheets
                        </button>
                    </div>
                    {mostrarUrl && (
                        <div style={{ marginTop:8, display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
                            <input
                                type="text"
                                placeholder="Pega el enlace de la hoja de Google Sheets…"
                                value={sheetsUrl}
                                onChange={e => setSheetsUrl(e.target.value)}
                                style={{ ...ms.input, flex:1, minWidth:200 }}
                            />
                            <button onClick={importarDesdeUrl} style={ms.btnGreen} disabled={importando || !sheetsUrl.trim()}>
                                {importando ? <><RefreshCw size={14} style={{ animation:'spin 1s linear infinite' }}/> Importando…</> : 'Importar'}
                            </button>
                        </div>
                    )}
                    {resumenImport && (
                        <div style={{ marginTop:10, padding:'8px 12px', background:'#e8f5e9', borderRadius:8, fontSize:'0.78rem', color:'#1b5e20' }}>
                            ✓ {resumenImport.alumnos} alumnos importados
                            {resumenImport.cols.length > 0 && (
                                <> · Columnas: <strong>{resumenImport.cols.join(', ')}</strong></>
                            )}
                        </div>
                    )}
                    {columnas.length > 0 && !resumenImport && (
                        <div style={{ marginTop:8, fontSize:'0.73rem', color:'#7f8c8d' }}>
                            {columnas.length} columna{columnas.length > 1 ? 's' : ''} de calificación guardada{columnas.length > 1 ? 's' : ''}: {columnas.map(c => c.header).join(', ')}
                        </div>
                    )}
                </div>

                {alumnos.length > 0 && (
                    <div style={{ maxHeight:220, overflowY:'auto', border:'1px solid #e0e4f0', borderRadius:10, marginBottom:14 }}>
                        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.83rem' }}>
                            <thead>
                                <tr style={{ background:'#f4f6f8', position:'sticky', top:0 }}>
                                    <th style={ms.th}>Nombre</th>
                                    <th style={ms.th}>Grupo</th>
                                    <th style={ms.th}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {alumnos.map((a, i) => (
                                    <tr key={a.id} style={{ background: i%2===0?'white':'#fafafa', borderBottom:'1px solid #f0f0f0' }}>
                                        <td style={ms.td}>{a.nombre}</td>
                                        <td style={ms.td}>{a.grupo}</td>
                                        <td style={{ ...ms.td, textAlign:'center' }}>
                                            <button onClick={() => eliminarAlumno(a.id)}
                                                style={{ background:'none', border:'none', cursor:'pointer', color:'#e74c3c', padding:'2px 4px' }}>
                                                <Trash2 size={13}/>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {alumnos.length === 0 && (
                    <div style={{ textAlign:'center', padding:'16px 0', color:'#bdc3c7', fontSize:'0.85rem', marginBottom:14 }}>
                        Sin alumnos aún. Añade manualmente o sube un archivo.
                    </div>
                )}

                {error && <div style={{ color:'#e74c3c', fontSize:'0.83rem', marginBottom:10 }}>⚠ {error}</div>}

                <div style={{ display:'flex', gap:10 }}>
                    <button onClick={onClose} style={ms.btnSecundario}>Cancelar</button>
                    <button onClick={guardar} disabled={guardando} style={{ ...ms.btnGreen, flex:1, justifyContent:'center' }}>
                        {guardando
                            ? <><RefreshCw size={14} style={{ animation:'spin 1s linear infinite' }}/> Guardando…</>
                            : <><Save size={15}/> Guardar grupo</>}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── HTML para imprimir agrupación ────────────────────────────────────────────
const htmlImpresion = (titulo, subgrupos, grupoNombre) => `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${titulo}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; padding: 24px; color: #2c3e50; }
  .encabezado { text-align: center; border-bottom: 3px solid #1565C0; padding-bottom: 16px; margin-bottom: 24px; }
  .titulo { font-size: 1.8rem; font-weight: 900; color: #1565C0; }
  .subtitulo { font-size: 0.95rem; color: #7f8c8d; margin-top: 6px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
  .card { border: 2px solid #1565C0; border-radius: 10px; overflow: hidden; break-inside: avoid; }
  .card-head { background: #1565C0; color: white; padding: 10px 14px; }
  .card-nombre { font-weight: 700; font-size: 1rem; }
  .card-tarea { font-size: 0.82rem; opacity: 0.88; margin-top: 4px; font-style: italic; }
  .card-body { padding: 10px 14px; }
  .miembro { padding: 4px 0; border-bottom: 1px solid #f0f0f0; font-size: 0.88rem; }
  .miembro:last-child { border-bottom: none; }
  .btn-print { display: block; margin: 0 auto 20px; padding: 10px 28px; background: #1565C0; color: white; border: none; border-radius: 8px; font-size: 1rem; font-weight: 700; cursor: pointer; }
  @media print { .btn-print { display: none; } }
</style>
</head>
<body>
<button class="btn-print" onclick="window.print()">🖨 Imprimir</button>
<div class="encabezado">
  <div class="titulo">${titulo}</div>
  <div class="subtitulo">${grupoNombre} · ${subgrupos.length} subgrupos · ${subgrupos.reduce((s, sg) => s + (sg.miembros?.length || 0), 0)} alumnos</div>
</div>
<div class="grid">
${subgrupos.map(sg => `  <div class="card">
    <div class="card-head">
      <div class="card-nombre">${sg.nombre}</div>
      ${sg.tarea ? `<div class="card-tarea">${sg.tarea}</div>` : ''}
    </div>
    <div class="card-body">
      ${(sg.miembros || []).map(m => `<div class="miembro">• ${m}</div>`).join('\n      ')}
    </div>
  </div>`).join('\n')}
</div>
</body>
</html>`;

// ─── Modal Crear / Editar Agrupación ─────────────────────────────────────────
function ModalCrearAgrupacion({ grupo, alumnos, profesorUid, onClose, onSaved, agrupacionExistente }) {
    const [titulo,    setTitulo]    = useState(agrupacionExistente?.titulo || '');
    const [tamano,    setTamano]    = useState(agrupacionExistente?.tamano || 4);
    const [subgrupos, setSubgrupos] = useState(agrupacionExistente?.subgrupos || []);
    const [generado,  setGenerado]  = useState(!!agrupacionExistente);
    const [guardando, setGuardando] = useState(false);
    const [error,     setError]     = useState('');

    const generar = () => {
        const k = Math.max(1, parseInt(tamano) || 4);
        const shuffled = [...alumnos].sort(() => Math.random() - 0.5);
        const n = shuffled.length;
        if (n === 0) { setError('Este grupo no tiene alumnos.'); return; }
        // floor(n/k) grupos garantiza tamaño mínimo k (algunos tendrán k+1)
        const numGrupos = Math.max(1, Math.floor(n / k));
        const base  = Math.floor(n / numGrupos);
        const extra = n - base * numGrupos; // primeros 'extra' grupos tienen base+1
        let offset = 0;
        const generated = Array.from({ length: numGrupos }, (_, i) => {
            const size = i < extra ? base + 1 : base;
            const miembros = shuffled.slice(offset, offset + size).map(a => a.nombre);
            offset += size;
            return { id: uid(), nombre: `Grupo ${i + 1}`, tarea: '', miembros };
        });
        setSubgrupos(generated);
        setGenerado(true);
        setError('');
    };

    const updateSubgrupo  = (id, changes) => setSubgrupos(prev => prev.map(sg => sg.id === id ? { ...sg, ...changes } : sg));
    const updateMiembro   = (sgId, idx, val) => setSubgrupos(prev => prev.map(sg => sg.id === sgId ? { ...sg, miembros: sg.miembros.map((m, i) => i === idx ? val : m) } : sg));
    const añadirMiembro   = (sgId) => setSubgrupos(prev => prev.map(sg => sg.id === sgId ? { ...sg, miembros: [...sg.miembros, ''] } : sg));
    const eliminarMiembro = (sgId, idx) => setSubgrupos(prev => prev.map(sg => sg.id === sgId ? { ...sg, miembros: sg.miembros.filter((_, i) => i !== idx) } : sg));

    const guardar = async () => {
        if (!titulo.trim()) { setError('Escribe un título para la agrupación.'); return; }
        if (!subgrupos.length) { setError('Genera los subgrupos primero.'); return; }
        setGuardando(true); setError('');
        try {
            const id = agrupacionExistente?.id || uid();
            await setDoc(doc(db, 'agrupaciones_profesor', id), {
                id, profesorUid,
                grupoId: grupo.id,
                grupoNombre: grupo.nombre,
                titulo: titulo.trim(),
                tamano: parseInt(tamano) || tamano,
                subgrupos,
                fechaCreacion: agrupacionExistente?.fechaCreacion || serverTimestamp()
            }, { merge: true });
            onSaved?.();
        } catch (e) { setError('Error al guardar: ' + e.message); }
        setGuardando(false);
    };

    const verImprimir = () => {
        const w = window.open('', '_blank');
        w.document.write(htmlImpresion(titulo || '(sin título)', subgrupos, grupo.nombre));
        w.document.close();
    };

    const numGruposEstimado = tamano > 0 && alumnos.length > 0 ? Math.max(1, Math.floor(alumnos.length / parseInt(tamano))) : null;

    return (
        <div style={ms.overlay} onClick={onClose}>
            <div style={{ ...ms.panel, maxWidth:700 }} onClick={e => e.stopPropagation()}>
                <div style={ms.header}>
                    <h3 style={{ margin:0, color:'#2c3e50', fontSize:'1.1rem' }}>
                        🗂 {agrupacionExistente ? 'Editar Agrupación' : 'Crear Agrupación'} — {grupo.nombre}
                    </h3>
                    <button onClick={onClose} style={ms.closeBtn}><X size={18}/></button>
                </div>

                <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
                    <div style={{ flex:2, minWidth:180 }}>
                        <label style={ms.label}>Título / Encabezado general</label>
                        <input value={titulo} onChange={e => setTitulo(e.target.value)}
                            placeholder="Ej: Los seres vivos" style={ms.input}/>
                    </div>
                    {!generado && (
                        <div style={{ minWidth:130 }}>
                            <label style={ms.label}>Tamaño de subgrupo</label>
                            <input type="number" min={1} max={alumnos.length || 99}
                                value={tamano} onChange={e => setTamano(e.target.value)}
                                style={{ ...ms.input, textAlign:'center' }}/>
                        </div>
                    )}
                </div>

                {!generado ? (
                    <div style={{ textAlign:'center', padding:'20px 0' }}>
                        <div style={{ color:'#7f8c8d', fontSize:'0.85rem', marginBottom:14 }}>
                            {alumnos.length} alumnos · grupos de {tamano || '?'}
                            {numGruposEstimado && ` → ${numGruposEstimado} subgrupos`}
                        </div>
                        <button onClick={generar}
                            style={{ ...ms.btnGreen, margin:'0 auto', justifyContent:'center' }}>
                            ✨ Generar Subgrupos
                        </button>
                    </div>
                ) : (
                    <>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                            <span style={{ fontSize:'0.8rem', color:'#7f8c8d' }}>
                                {subgrupos.length} subgrupos · {subgrupos.reduce((s, sg) => s + (sg.miembros?.length || 0), 0)} alumnos
                            </span>
                            {!agrupacionExistente && (
                                <button onClick={() => { setGenerado(false); setSubgrupos([]); }}
                                    style={{ ...ms.btnSecundario, padding:'5px 10px', fontSize:'0.78rem' }}>
                                    ↺ Regenerar
                                </button>
                            )}
                        </div>
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(190px, 1fr))', gap:10, maxHeight:380, overflowY:'auto', marginBottom:16, padding:2 }}>
                            {subgrupos.map(sg => (
                                <div key={sg.id} style={{ border:'2px solid #1565C0', borderRadius:10, overflow:'hidden' }}>
                                    <div style={{ background:'#1565C0', padding:'8px 12px' }}>
                                        <input value={sg.nombre}
                                            onChange={e => updateSubgrupo(sg.id, { nombre: e.target.value })}
                                            style={{ background:'transparent', border:'none', color:'white', fontWeight:700, fontSize:'0.9rem', width:'100%', outline:'none' }}/>
                                        <input value={sg.tarea}
                                            onChange={e => updateSubgrupo(sg.id, { tarea: e.target.value })}
                                            placeholder="Tarea / subtema…"
                                            style={{ background:'rgba(255,255,255,0.18)', border:'none', borderRadius:4, color:'white', fontSize:'0.78rem', width:'100%', outline:'none', marginTop:5, padding:'3px 7px', fontStyle:'italic' }}/>
                                    </div>
                                    <div style={{ padding:'8px 10px', background:'#f8faff' }}>
                                        {(sg.miembros || []).map((m, idx) => (
                                            <div key={idx} style={{ display:'flex', alignItems:'center', gap:4, marginBottom:3 }}>
                                                <input value={m}
                                                    onChange={e => updateMiembro(sg.id, idx, e.target.value)}
                                                    style={{ flex:1, border:'1px solid #e0e4f0', borderRadius:4, padding:'3px 6px', fontSize:'0.8rem', outline:'none', fontFamily:'inherit' }}/>
                                                <button onClick={() => eliminarMiembro(sg.id, idx)}
                                                    style={{ background:'none', border:'none', cursor:'pointer', color:'#e74c3c', padding:'2px', flexShrink:0 }}>
                                                    <X size={11}/>
                                                </button>
                                            </div>
                                        ))}
                                        <button onClick={() => añadirMiembro(sg.id)}
                                            style={{ marginTop:4, background:'none', border:'1px dashed #1565C0', color:'#1565C0', borderRadius:4, padding:'2px 8px', cursor:'pointer', fontSize:'0.75rem', width:'100%' }}>
                                            + Añadir miembro
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {error && <div style={{ color:'#e74c3c', fontSize:'0.83rem', marginBottom:10 }}>⚠ {error}</div>}

                <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                    <button onClick={onClose} style={ms.btnSecundario}>Cancelar</button>
                    {generado && (
                        <button onClick={verImprimir}
                            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:9, border:'none', background:'#7f8c8d', color:'white', fontWeight:700, cursor:'pointer', fontSize:'0.88rem' }}>
                            🖨 Ver / Imprimir
                        </button>
                    )}
                    {generado && (
                        <button onClick={guardar} disabled={guardando}
                            style={{ ...ms.btnGreen, flex:1, justifyContent:'center' }}>
                            {guardando
                                ? <><RefreshCw size={14} style={{ animation:'spin 1s linear infinite' }}/> Guardando…</>
                                : <><Save size={15}/> {agrupacionExistente ? 'Actualizar' : 'Guardar Agrupación'}</>}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─── Números con coma o punto decimal ("7,5" o "7.5") ──────────────────────────
const aNum = (v) => parseFloat(String(v ?? '').trim().replace(',', '.'));

// ── Calificación del boletín (In/Suf/Bi/Not/Sob) con intervalos por grupo ──
// Se guardan los mínimos de cada nivel; por debajo de Suf = In.
const CALIF_DEF = { activa: true, Suf: 5, Bi: 6, Not: 7, Sob: 9 };
const CALIF_NIVELES = [
    { k: 'In',  color: '#c62828', bg: '#ffebee' },
    { k: 'Suf', color: '#ef6c00', bg: '#fff3e0' },
    { k: 'Bi',  color: '#b28704', bg: '#fffde7' },
    { k: 'Not', color: '#2e7d32', bg: '#e8f5e9' },
    { k: 'Sob', color: '#1565C0', bg: '#e3f2fd' },
];
const califDe = (nota, cfg) => {
    const n = aNum(nota);
    if (isNaN(n)) return null;
    const c = { ...CALIF_DEF, ...(cfg || {}) };
    const k = n >= c.Sob ? 'Sob' : n >= c.Not ? 'Not' : n >= c.Bi ? 'Bi' : n >= c.Suf ? 'Suf' : 'In';
    return CALIF_NIVELES.find(x => x.k === k);
};
function BadgeCalif({ nota, cfg }) {
    const c = califDe(nota, cfg);
    if (!c) return null;
    return <span style={{ marginLeft:6, padding:'1px 6px', borderRadius:6, fontSize:'0.72rem', fontWeight:700, color:c.color, background:c.bg, border:`1px solid ${c.color}55` }}>{c.k}</span>;
}

// ─── Hoja imprimible con la información de uno o varios alumnos ───────────────
const imprimirInfoAlumnos = (grupo, lista, info) => {
    const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fecha = new Date().toLocaleDateString('es-ES');
    const w = window.open('', '_blank');
    if (!w) { alert('El navegador ha bloqueado la ventana de impresión. Permite las ventanas emergentes.'); return; }
    w.document.write(`<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Información — ${esc(lista.length === 1 ? lista[0].nombre : grupo.nombre)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: Arial, sans-serif; color: #222; max-width: 190mm; margin: 0 auto; padding: 12px; }
  .ficha { padding: 14px 4px 18px; }
  .ficha + .ficha { border-top: 1px dashed #999; }
  .cab { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; border-bottom: 2px solid #1565C0; padding-bottom: 6px; break-after: avoid; }
  .nombre { font-size: 17px; font-weight: 700; color: #1565C0; }
  .datos { font-size: 12px; color: #666; white-space: nowrap; }
  .texto { font-size: 14px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; margin-top: 10px; }
  button { display: block; margin: 0 auto 12px; padding: 10px 28px; background: #1565C0; color: white; border: none; border-radius: 8px; font-size: 15px; font-weight: 700; cursor: pointer; }
  @page { size: A4; margin: 14mm; }
  @media print { button { display: none; } body { padding: 0; } .ficha { break-inside: avoid; } }
</style></head><body>
<button onclick="window.print()">🖨 Imprimir</button>
${lista.map(a => `<div class="ficha"><div class="cab"><div class="nombre">${esc(a.nombre)}</div><div class="datos">${esc(grupo.nombre)} · ${fecha}</div></div><div class="texto">${esc((info[a.id] || '').trim())}</div></div>`).join('\n')}
</body></html>`);
    w.document.close();
};

// ─── TablaGrupo ───────────────────────────────────────────────────────────────
function TablaGrupo({ grupo, profesorUid, onSaved, onDirtyChange }) {
    const gNorm = normalizarGrupo(grupo);
    const [hojas,             setHojas]             = useState(gNorm.hojas);
    const [hojaIdx,           setHojaIdx]           = useState(0);
    const [alumnos,           setAlumnos]           = useState(grupo.ordenManual ? (grupo.alumnos || []) : sortAlpha(grupo.alumnos || []));
    const [ordenManual,       setOrdenManual]       = useState(!!grupo.ordenManual);
    const [infoAlumnos,       setInfoAlumnos]       = useState(grupo.infoAlumnos || {}); // { [alumnoId]: texto }
    const [infoAbierta,       setInfoAbierta]       = useState({}); // { [alumnoId]: true }
    const [guardando,         setGuardando]         = useState(false);
    const [guardadoOk,        setGuardadoOk]        = useState(false);
    const [editHeader,        setEditHeader]        = useState(null);
    const [tempHeader,        setTempHeader]        = useState('');
    const [ocultarGrupo,      setOcultarGrupo]      = useState(grupo.grupoColOculta || false);
    const [isDirty,           setIsDirty]           = useState(false);
    const [editAlumno,        setEditAlumno]        = useState(null);
    const [tempNombreAlumno,  setTempNombreAlumno]  = useState('');
    const [editHojaNombre,    setEditHojaNombre]    = useState(null);
    const [tempNombreHoja,    setTempNombreHoja]    = useState('');
    const [modalAgrupacion,   setModalAgrupacion]   = useState(false);
    const [modalInforme,      setModalInforme]      = useState(false);
    const [obsInforme,        setObsInforme]        = useState(grupo.observacionesInforme || {});
    const [calif,             setCalif]             = useState({ ...CALIF_DEF, ...(grupo.calificacion || {}) });
    const [editCalif,         setEditCalif]         = useState(null); // borrador {Suf,Bi,Not,Sob} como texto

    const [pantallaCompleta,  setPantallaCompleta]  = useState(false);

    // Esc sale de la pantalla completa (salvo si se está escribiendo o hay un modal abierto)
    useEffect(() => {
        if (!pantallaCompleta || modalAgrupacion || modalInforme) return undefined;
        const alPulsar = (e) => {
            if (e.key === 'Escape' && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) setPantallaCompleta(false);
        };
        window.addEventListener('keydown', alPulsar);
        return () => window.removeEventListener('keydown', alPulsar);
    }, [pantallaCompleta, modalAgrupacion, modalInforme]);

    const hoja     = hojas[hojaIdx] || hojas[0];
    const columnas = hoja?.columnas || [];

    // Textos de información escritos y aún no confirmados en Firestore: { [alumnoId]: true }
    const [infoPend, setInfoPend] = useState({});
    const infoRef = useRef(infoAlumnos);
    const sinGuardar = isDirty || Object.keys(infoPend).length > 0;

    useEffect(() => { onDirtyChange?.(sinGuardar); }, [sinGuardar, onDirtyChange]);

    // Aviso del navegador al cerrar o recargar con cambios sin guardar
    useEffect(() => {
        if (!sinGuardar) return undefined;
        const avisar = (e) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', avisar);
        return () => window.removeEventListener('beforeunload', avisar);
    }, [sinGuardar]);

    // ── Orden de las filas ────────────────────────────────────────────────────
    const moverAlumno = (idx, dir) => {
        const j = idx + dir;
        if (j < 0 || j >= alumnos.length) return;
        const arr = [...alumnos];
        [arr[idx], arr[j]] = [arr[j], arr[idx]];
        setAlumnos(arr);
        setOrdenManual(true);
        setCeldaActiva(null);
        setIsDirty(true);
    };
    const ordenarAZ = () => {
        setAlumnos(prev => sortAlpha(prev));
        setOrdenManual(false);
        setCeldaActiva(null);
        setIsDirty(true);
    };

    // ── Información de cada alumno (faltas, incidencias, pendientes…) ─────────
    const tieneInfo = (id) => !!(infoAlumnos[id] || '').trim();
    const setInfo = (id, texto) => {
        infoRef.current = { ...infoRef.current, [id]: texto };
        setInfoAlumnos(infoRef.current);
        setInfoPend(prev => ({ ...prev, [id]: true }));
    };
    // Quita de pendientes los que no han cambiado desde que se enviaron
    const confirmarInfo = (enviados) => setInfoPend(prev => Object.fromEntries(
        Object.entries(prev).filter(([id]) => !(id in enviados) || enviados[id] !== infoRef.current[id])));
    // Al salir del cuadro se guarda solo el texto de ese alumno, sin tocar los demás
    const guardarInfo = async (id) => {
        if (!infoPend[id]) return;
        const texto = infoRef.current[id] || '';
        try {
            await updateDoc(doc(db, 'grupos_profesor', grupo.id), new FieldPath('infoAlumnos', id), texto);
            grupo.infoAlumnos = { ...(grupo.infoAlumnos || {}), [id]: texto };
            confirmarInfo({ [id]: texto });
        } catch (e) { console.error('Error al guardar la información:', e); } // sigue como «Sin guardar»
    };
    const añadirApartado = (id, titulo) => {
        const t = (infoAlumnos[id] || '').trimEnd();
        setInfo(id, `${t}${t ? '\n' : ''}${titulo}: `);
        setTimeout(() => {
            const el = document.getElementById(`info-${id}`);
            if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
        }, 0);
    };
    const imprimirTodas = () => {
        const lista = alumnos.filter(a => tieneInfo(a.id));
        if (!lista.length) { alert('Ningún alumno tiene información escrita. Pulsa la «i» junto a su nombre para añadirla.'); return; }
        imprimirInfoAlumnos(grupo, lista, infoAlumnos);
    };

    const celdaKey = (aId, cId) => `${aId}__${cId}`;

    const getCeldaEnHoja = (h, aId, cId) => h.celdas?.[celdaKey(aId, cId)] ?? '';
    const getCelda = (aId, cId) => getCeldaEnHoja(hoja, aId, cId);

    const setCelda = (aId, cId, val) => {
        setHojas(prev => prev.map((h, i) => i === hojaIdx
            ? { ...h, celdas: { ...h.celdas, [celdaKey(aId, cId)]: val } } : h));
        setIsDirty(true);
    };

    // ── Rellenar arrastrando (como en las hojas de cálculo) ───────────────────
    // Celda activa = última celda enfocada; su tirador (cuadradito) se arrastra
    // hacia arriba/abajo en la misma columna y copia el valor en las demás.
    const [celdaActiva, setCeldaActiva] = useState(null);   // { fila, colId }
    const [arrastre,    setArrastre]    = useState(null);   // { colId, desde, hasta }
    const arrastreRef = useRef(null);

    const rellenarColumna = (colId, desde, hasta) => {
        const origen = alumnos[desde];
        if (!origen || desde === hasta) return;
        const val = getCelda(origen.id, colId);
        const [a, b] = desde < hasta ? [desde, hasta] : [hasta, desde];
        setHojas(prev => prev.map((h, i) => {
            if (i !== hojaIdx) return h;
            const celdas = { ...h.celdas };
            for (let f = a; f <= b; f++) {
                if (f !== desde && alumnos[f]) celdas[celdaKey(alumnos[f].id, colId)] = val;
            }
            return { ...h, celdas };
        }));
        setIsDirty(true);
    };

    const empezarArrastre = (e, fila, colId) => {
        e.preventDefault();
        e.stopPropagation();
        const st = { colId, desde: fila, hasta: fila };
        arrastreRef.current = st;
        setArrastre(st);
        const mover = (ev) => {
            const td = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('td[data-fila]');
            const cur = arrastreRef.current;
            if (!td || !cur || td.dataset.col !== cur.colId) return;
            const f = Number(td.dataset.fila);
            if (f !== cur.hasta) {
                arrastreRef.current = { ...cur, hasta: f };
                setArrastre(arrastreRef.current);
            }
        };
        const soltar = () => {
            window.removeEventListener('pointermove', mover);
            window.removeEventListener('pointerup', soltar);
            window.removeEventListener('pointercancel', soltar);
            const cur = arrastreRef.current;
            arrastreRef.current = null;
            setArrastre(null);
            if (cur) {
                rellenarColumna(cur.colId, cur.desde, cur.hasta);
                setCeldaActiva({ fila: cur.hasta, colId: cur.colId });
            }
        };
        window.addEventListener('pointermove', mover);
        window.addEventListener('pointerup', soltar);
        window.addEventListener('pointercancel', soltar);
    };

    const enRangoArrastre = (fila, colId) => {
        if (!arrastre || arrastre.colId !== colId) return false;
        const [a, b] = arrastre.desde < arrastre.hasta ? [arrastre.desde, arrastre.hasta] : [arrastre.hasta, arrastre.desde];
        return fila >= a && fila <= b;
    };

    // Encuentra la columna con num dado en cualquier hoja
    const getColByNum = (num) => {
        for (const h of hojas) {
            const col = h.columnas.find(c => c.num === num);
            if (col) return { col, h };
        }
        return null;
    };

    // ── Evaluador de fórmulas (referencias por número de columna) ─────────────
    // Sintaxis: PROMEDIO(1,2,3), MAX(1,5), MIN(2,7)  —  números = nº de columna global
    const evaluarFormula = useCallback((formula, alumnoId, depth = 0) => {
        if (depth > 5 || !formula.trim()) return '';
        const match = formula.trim().match(/^(PROMEDIO|MAX|MIN)\((.+)\)$/i);
        if (!match) {
            const n = aNum(formula);
            return isNaN(n) ? '' : String(n);
        }
        const fn = match[1].toUpperCase();
        const nums = match[2].split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
        const vals = nums.map(num => {
            const found = getColByNum(num);
            if (!found) return NaN;
            const { col, h } = found;
            const raw = col.esFormula
                ? evaluarFormula(col.formula || '', alumnoId, depth + 1)
                : getCeldaEnHoja(h, alumnoId, col.id);
            return aNum(raw);
        }).filter(v => !isNaN(v));
        if (!vals.length) return '';
        if (fn === 'PROMEDIO') return (vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(2);
        if (fn === 'MAX') return Math.max(...vals).toFixed(2);
        if (fn === 'MIN') return Math.min(...vals).toFixed(2);
        return '';
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hojas]);

    const getValor = (alumnoId, col) =>
        col.esFormula ? evaluarFormula(col.formula || '', alumnoId) : getCelda(alumnoId, col.id);

    // ── Recuperaciones: una columna con recuperaDe = id del examen que recupera ──
    // En la nota final, el examen cuenta con la nota más alta entre él y sus recuperaciones.
    const recupsDe = (h, colId) => (h?.columnas || []).filter(c => c.recuperaDe === colId);

    const valorConRecup = (h, alumnoId, col) => {
        const vals = [col, ...recupsDe(h, col.id)]
            .map(c => aNum(c.esFormula ? evaluarFormula(c.formula || '', alumnoId) : getCeldaEnHoja(h, alumnoId, c.id)))
            .filter(v => !isNaN(v));
        return vals.length ? Math.max(...vals) : NaN;
    };

    // ── Nota Final ponderada ──────────────────────────────────────────────────
    const notaFinalEnHoja = (h, alumnoId) => {
        const colsConPct = (h?.columnas || []).filter(c => !c.recuperaDe && c.porcentaje != null && Number(c.porcentaje) > 0);
        if (!colsConPct.length) return '';
        let total = 0;
        colsConPct.forEach(c => {
            const v = valorConRecup(h, alumnoId, c);
            if (!isNaN(v)) total += v * (Number(c.porcentaje) / 100);
        });
        return total.toFixed(2);
    };
    const notaFinal = (alumnoId) => notaFinalEnHoja(hoja, alumnoId);

    // ¿La recuperación mejora la nota del examen? (para resaltarla)
    const recupMejora = (alumnoId, recCol) => {
        const exam = columnas.find(c => c.id === recCol.recuperaDe);
        if (!exam) return false;
        const r = aNum(getCelda(alumnoId, recCol.id));
        const e = aNum(getValor(alumnoId, exam));
        return !isNaN(r) && (isNaN(e) || r > e);
    };

    const mediaCol = (col) => {
        const vals = alumnos.map(a => aNum(getValor(a.id, col))).filter(v => !isNaN(v));
        if (!vals.length) return '';
        return (vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(2);
    };

    // ── Convertir una columna a nota sobre 10 ─────────────────────────────────
    const convertirSobre10 = (col) => {
        const resp = window.prompt(`¿Sobre cuánto están puntuadas las notas de "${col.header}"?\nSe convertirán todas a nota sobre 10.`, '');
        if (resp == null) return;
        const max = aNum(resp);
        if (isNaN(max) || max <= 0) { alert('Introduce un número mayor que 0.'); return; }
        setHojas(prev => prev.map((h, i) => {
            if (i !== hojaIdx) return h;
            const celdas = { ...h.celdas };
            alumnos.forEach(a => {
                const k = celdaKey(a.id, col.id);
                const raw = celdas[k];
                const v = aNum(raw);
                if (isNaN(v)) return;
                const conv = String(Math.round((v * 10 / max) * 100) / 100);
                celdas[k] = String(raw).includes(',') ? conv.replace('.', ',') : conv;
            });
            return { ...h, celdas };
        }));
        setIsDirty(true);
    };

    const notaFinalMedia = () => {
        const vals = alumnos.map(a => aNum(notaFinal(a.id))).filter(v => !isNaN(v));
        if (!vals.length) return '';
        return (vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(2);
    };

    // ── Número global siguiente para columnas ─────────────────────────────────
    const nextColNum = () => {
        const all = hojas.flatMap(h => h.columnas.map(c => c.num || 0));
        return all.length ? Math.max(...all) + 1 : 1;
    };

    // ── Auto-guardado de visibilidad ──────────────────────────────────────────
    // Los guardados van en cola y comprueban que nadie ha cambiado el grupo en otro sitio
    const baseRef = useRef(huella(grupo));
    const colaRef = useRef(Promise.resolve());
    const enCola = (fn) => {
        const p = colaRef.current.then(fn);
        colaRef.current = p.catch(() => {});
        return p;
    };
    const autoGuardarOculta = (newHojas, newGrupoOculta) => enCola(async () => {
        try {
            baseRef.current = await guardarGrupo(grupo.id, baseRef.current, (tx, ref, datos) => {
                tx.update(ref, { hojas: newHojas, grupoColOculta: newGrupoOculta });
                return huella({ ...datos, hojas: newHojas });
            });
            grupo.hojas = newHojas; // para que «Editar grupo» parta de lo guardado
            grupo.grupoColOculta = newGrupoOculta;
        } catch (e) {
            console.error('Error al guardar visibilidad:', e);
            setIsDirty(true);
        }
    });

    // ── Calificación (In/Suf/Bi/Not/Sob): se guarda al momento en el grupo ──
    const guardarCalif = async (nuevo) => {
        setCalif(nuevo);
        grupo.calificacion = nuevo; // la lista del padre no se recarga: así se conserva al cambiar de grupo y volver
        try { await updateDoc(doc(db, 'grupos_profesor', grupo.id), { calificacion: nuevo }); }
        catch (e) { console.error('Error al guardar la calificación:', e); }
    };
    const aplicarEditCalif = () => {
        const v = {};
        for (const k of ['Suf', 'Bi', 'Not', 'Sob']) v[k] = aNum(editCalif[k]);
        if (Object.values(v).some(x => isNaN(x))) { alert('Escribe un número en cada nivel.'); return; }
        if (!(v.Suf < v.Bi && v.Bi < v.Not && v.Not < v.Sob)) { alert('Los mínimos deben ir de menor a mayor: Suf < Bi < Not < Sob.'); return; }
        guardarCalif({ ...calif, ...v });
        setEditCalif(null);
    };

    // ── Operaciones de columna ────────────────────────────────────────────────
    const updateColumnas = (fn, autoSave = false) => {
        setHojas(prev => {
            const newHojas = prev.map((h, i) => i === hojaIdx ? { ...h, columnas: fn(h.columnas) } : h);
            if (autoSave) autoGuardarOculta(newHojas, ocultarGrupo);
            return newHojas;
        });
        if (!autoSave) setIsDirty(true);
    };

    const añadirColumna = () => {
        const num = nextColNum();
        updateColumnas(cols => [...cols, {
            id: uid(), num, header: `T${num}`,
            oculta: false, porcentaje: null, esFormula: false, formula: ''
        }]);
    };

    const eliminarColumna = (id) => {
        setHojas(prev => prev.map((h, i) => i !== hojaIdx ? h : {
            ...h,
            columnas: h.columnas.filter(c => c.id !== id)
                .map(c => c.recuperaDe === id ? { ...c, recuperaDe: '' } : c),
            celdas: Object.fromEntries(Object.entries(h.celdas || {}).filter(([k]) => !k.endsWith(`__${id}`)))
        }));
        setIsDirty(true);
    };

    const actualizarColumna = (id, changes) => {
        const esOculta = 'oculta' in changes;
        updateColumnas(cols => cols.map(c => c.id === id ? { ...c, ...changes } : c), esOculta);
    };

    const moverColumna = (id, dir) => {
        updateColumnas(cols => {
            const idx = cols.findIndex(c => c.id === id);
            const newIdx = idx + dir;
            if (newIdx < 0 || newIdx >= cols.length) return cols;
            const arr = [...cols];
            [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
            return arr;
        });
    };

    const toggleOcultarGrupo = (val) => {
        setOcultarGrupo(val);
        setHojas(prev => { autoGuardarOculta(prev, val); return prev; });
    };

    const ocultarTodas = () => {
        setOcultarGrupo(true);
        setHojas(prev => {
            const newHojas = prev.map((h, i) => i === hojaIdx
                ? { ...h, columnas: h.columnas.map(c => ({ ...c, oculta: true })) } : h);
            autoGuardarOculta(newHojas, true);
            return newHojas;
        });
    };

    const mostrarTodas = () => {
        setOcultarGrupo(false);
        setHojas(prev => {
            const newHojas = prev.map((h, i) => i === hojaIdx
                ? { ...h, columnas: h.columnas.map(c => ({ ...c, oculta: false })) } : h);
            autoGuardarOculta(newHojas, false);
            return newHojas;
        });
    };

    // ── Operaciones de hojas ──────────────────────────────────────────────────
    const añadirHoja = () => {
        setHojas(prev => {
            const newHoja = { id: uid(), nombre: `Evaluación ${prev.length + 1}`, columnas: [], celdas: {} };
            setHojaIdx(prev.length);
            return [...prev, newHoja];
        });
        setIsDirty(true);
    };

    const eliminarHoja = (idx) => {
        if (hojas.length <= 1) return;
        setHojas(prev => prev.filter((_, i) => i !== idx));
        setHojaIdx(prev => Math.min(prev, hojas.length - 2));
        setIsDirty(true);
    };

    const moverHoja = (idx, dir) => {
        const newIdx = idx + dir;
        if (newIdx < 0 || newIdx >= hojas.length) return;
        setHojas(prev => {
            const arr = [...prev];
            [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
            return arr;
        });
        setHojaIdx(prev => prev === idx ? newIdx : prev === newIdx ? idx : prev);
        setIsDirty(true);
    };

    // ── Guardar / Exportar ────────────────────────────────────────────────────
    const guardar = async () => {
        setGuardando(true);
        try {
            // De la información solo se escriben los textos cambiados: nunca se pisan ni se borran los demás
            const enviados = Object.fromEntries(Object.keys(infoPend).map(id => [id, infoRef.current[id] || '']));
            const escribir = (tx, ref) => {
                tx.update(ref,
                    'hojas', hojas, 'alumnos', alumnos, 'grupoColOculta', ocultarGrupo, 'ordenManual', ordenManual,
                    ...Object.entries(enviados).flatMap(([id, texto]) => [new FieldPath('infoAlumnos', id), texto]));
                return huella({ hojas, alumnos });
            };
            try {
                await enCola(async () => { baseRef.current = await guardarGrupo(grupo.id, baseRef.current, escribir); });
            } catch (e) {
                if (!(e instanceof ConflictoGrupo)) throw e;
                const pisar = window.confirm(
                    'Este grupo ha cambiado en otra pestaña o dispositivo desde que lo abriste (notas o alumnos nuevos, por ejemplo).\n\n'
                    + 'CANCELAR (recomendado): no se guarda nada y tus cambios siguen en pantalla. Descárgalos con «.xlsx» y recarga la página.\n\n'
                    + 'ACEPTAR: se guarda lo de esta pantalla y se PIERDEN los cambios hechos en el otro sitio.');
                if (!pisar) { setGuardando(false); return; }
                await enCola(async () => { baseRef.current = await guardarGrupo(grupo.id, null, escribir); });
            }
            confirmarInfo(enviados);
            setGuardadoOk(true);
            setIsDirty(false);
            setTimeout(() => setGuardadoOk(false), 2500);
            if (onSaved) onSaved();
        } catch (e) { alert('Error al guardar: ' + e.message); }
        setGuardando(false);
    };

    // ── Notas de «Agregar a grupo» que quedaron en el formato antiguo ─────────
    const [avisoOcultas, setAvisoOcultas] = useState(true);
    const ocultas = avisoOcultas && !hojas.some(h => h.recuperada) ? notasOcultas(grupo) : [];
    const recuperarOcultas = () => {
        let num = nextColNum();
        const celdas = {};
        const cols = ocultas.map(o => {
            const id = uid();
            Object.entries(o.valores).forEach(([aId, v]) => { celdas[celdaKey(aId, id)] = v; });
            return { id, num: num++, header: o.header, oculta: false, porcentaje: null, esFormula: false, formula: '' };
        });
        setHojas(prev => [...prev, { id: uid(), nombre: 'Notas recuperadas', recuperada: true, columnas: cols, celdas }]);
        setHojaIdx(hojas.length);
        setIsDirty(true);
    };

    const exportar = async () => {
        const XLSX = await cargarXLSX();
        const wb = XLSX.utils.book_new();
        hojas.forEach(h => {
            const cab = ['Nombre', 'Grupo', ...h.columnas.map(c => `[${c.num}] ${c.header}`), 'Nota Final', ...(calif.activa ? ['Calificación'] : [])];
            const filas = alumnos.map(a => [
                a.nombre, a.grupo,
                ...h.columnas.map(c => c.esFormula
                    ? evaluarFormula(c.formula || '', a.id)
                    : getCeldaEnHoja(h, a.id, c.id)),
                notaFinalEnHoja(h, a.id),
                ...(calif.activa ? [califDe(notaFinalEnHoja(h, a.id), calif)?.k || ''] : [])
            ]);
            const mediaH = (vals) => {
                const v = vals.map(aNum).filter(x => !isNaN(x));
                return v.length ? (v.reduce((s, x) => s + x, 0) / v.length).toFixed(2) : '';
            };
            const media = ['Media', '',
                ...h.columnas.map(c => mediaH(alumnos.map(a => c.esFormula ? evaluarFormula(c.formula || '', a.id) : getCeldaEnHoja(h, a.id, c.id)))),
                mediaH(alumnos.map(a => notaFinalEnHoja(h, a.id)))];
            const ws = XLSX.utils.aoa_to_sheet([cab, ...filas, [], media]);
            XLSX.utils.book_append_sheet(wb, ws, h.nombre.slice(0, 31));
        });
        XLSX.writeFile(wb, `${grupo.nombre}.xlsx`);
    };

    // ── Ancho de las columnas (como en una hoja de cálculo) ───────────────────
    // Es solo aspecto: se recuerda en este navegador y no toca los datos del grupo.
    // Vacío = anchos automáticos. Al arrastrar por primera vez se fijan los que se ven.
    const claveAnchos = `pikt_anchos_grupo_${grupo.id}`;
    const [anchos, setAnchos] = useState(() => {
        try { return JSON.parse(localStorage.getItem(claveAnchos)) || {}; } catch { return {}; }
    });
    const tablaRef = useRef(null);
    // La tabla se ve entera (sin scroll vertical propio): al bajar la página, la cabecera
    // se desplaza lo que la tabla haya salido por arriba para quedar siempre a la vista.
    const marcoRef = useRef(null);
    useEffect(() => {
        const ajustar = () => {
            const marco = marcoRef.current;
            if (!marco) return;
            const rect = marco.getBoundingClientRect();
            const cab = tablaRef.current?.tHead?.offsetHeight || 0;
            const y = Math.min(Math.max(0, -rect.top), Math.max(0, rect.height - cab - 60));
            marco.style.setProperty('--gt-top', `${Math.floor(y)}px`);
        };
        ajustar();
        window.addEventListener('scroll', ajustar, true);
        window.addEventListener('resize', ajustar);
        return () => {
            window.removeEventListener('scroll', ajustar, true);
            window.removeEventListener('resize', ajustar);
        };
    }, [pantallaCompleta, hojaIdx]);
    const anchosFijos = Object.keys(anchos).length > 0;
    const ANCHO_DEF = { __nombre: 220, __grupo: 90, __final: 120 };
    const ANCHO_MIN = { __nombre: 110, __final: 70 };
    const anchoDe = (id) => anchos[id] || ANCHO_DEF[id] || 130;
    const guardarAnchos = (nuevo) => {
        setAnchos(nuevo);
        try {
            if (Object.keys(nuevo).length) localStorage.setItem(claveAnchos, JSON.stringify(nuevo));
            else localStorage.removeItem(claveAnchos);
        } catch { /* sin almacenamiento: solo dura esta sesión */ }
    };
    const medirAnchos = () => {
        const m = { ...anchos };
        tablaRef.current?.querySelectorAll('th[data-ancho]').forEach(th => { m[th.dataset.ancho] = Math.round(th.getBoundingClientRect().width); });
        return m;
    };
    const empezarAncho = (e, id) => {
        if (e.button) return;
        e.preventDefault();
        e.stopPropagation();
        const base = medirAnchos();
        const x0 = e.clientX;
        const w0 = base[id] || anchoDe(id);
        let actual = null;
        const mover = (ev) => {
            if (actual === null && Math.abs(ev.clientX - x0) < 3) return; // un clic no es arrastrar
            actual = { ...base, [id]: Math.max(ANCHO_MIN[id] || 40, Math.round(w0 + ev.clientX - x0)) };
            setAnchos(actual);
        };
        const soltar = () => {
            window.removeEventListener('pointermove', mover);
            window.removeEventListener('pointerup', soltar);
            window.removeEventListener('pointercancel', soltar);
            if (actual) guardarAnchos(actual);
        };
        window.addEventListener('pointermove', mover);
        window.addEventListener('pointerup', soltar);
        window.addEventListener('pointercancel', soltar);
    };
    // Doble clic: ajustar al contenido
    const ajustarAncho = (id) => {
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = '14px Arial';
        const mide = (t) => ctx.measureText(String(t ?? '')).width;
        const col = columnas.find(c => c.id === id);
        let w;
        if (id === '__nombre') w = Math.max(...alumnos.map(a => mide(a.nombre)), 60) + 110;
        else if (id === '__grupo') w = Math.max(...alumnos.map(a => mide(a.grupo)), 40) + 46;
        else if (id === '__final') w = 120;
        else w = Math.max(...alumnos.map(a => mide(getValor(a.id, col))), mide(getCelda('__nota__', id)), 20) + 28;
        guardarAnchos({ ...medirAnchos(), [id]: Math.max(ANCHO_MIN[id] || 40, Math.round(w)) });
    };
    const tiradorAncho = (id) => (
        <div className="gt-tirador" onPointerDown={e => empezarAncho(e, id)} onClick={e => e.stopPropagation()}
            onDoubleClick={e => { e.stopPropagation(); ajustarAncho(id); }}
            title="Arrastra para cambiar el ancho · doble clic: ajustar al contenido"/>
    );
    const anchoTabla = () => anchoDe('__nombre') + (ocultarGrupo ? 24 : anchoDe('__grupo')) + anchoDe('__final')
        + columnas.reduce((t, c) => t + (c.oculta ? 24 : anchoDe(c.id)), 0);

    // ── Imprimir la tabla como se ve: hoja actual, orden, columnas visibles, anchos,
    // colores y los cuadros de información que estén abiertos ─────────────────
    const imprimirTabla = () => {
        const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const w = window.open('', '_blank');
        if (!w) { alert('El navegador ha bloqueado la ventana de impresión. Permite las ventanas emergentes.'); return; }
        const m = medirAnchos();
        const cols = columnas.filter(c => !c.oculta);
        // En papel no salen las flechas, la ⓘ ni los botones: el nombre necesita menos sitio
        const px = [Math.max(110, (m.__nombre || 220) - 60), ...(ocultarGrupo ? [] : [m.__grupo || 90]), ...cols.map(c => m[c.id] || 130), m.__final || 120];
        const total = px.reduce((t, x) => t + x, 0);
        const horizontal = total > 850;
        const letra = Math.max(7, Math.min(13, 13 * (horizontal ? 1045 : 718) / total)).toFixed(1);
        const badge = (nota) => {
            const c = calif.activa ? califDe(nota, calif) : null;
            return c ? ` <span class="badge" style="color:${c.color};background:${c.bg}">${c.k}</span>` : '';
        };
        const celda = (a, c) => {
            if (c.esFormula) return `<td style="color:#6d28d9;font-weight:700">${esc(evaluarFormula(c.formula || '', a.id) || '—')}</td>`;
            const mejora = c.recuperaDe && recupMejora(a.id, c);
            return `<td${mejora ? ' style="background:#e8f5e9;color:#2e7d32;font-weight:700"' : ''}>${esc(getCelda(a.id, c.id))}</td>`;
        };
        const filas = alumnos.map((a, i) => {
            const nf = notaFinal(a.id);
            const fila = `<tr class="${i % 2 ? 'par' : ''}"><td class="izq">${esc(a.nombre)}</td>${ocultarGrupo ? '' : `<td>${esc(a.grupo)}</td>`}${cols.map(c => celda(a, c)).join('')}`
                + `<td class="final">${nf === '' ? '—' : `<b style="color:${parseFloat(nf) >= calif.Suf ? '#1e8449' : '#c0392b'}">${esc(nf)}</b>${badge(nf)}`}</td></tr>`;
            return fila + (infoAbierta[a.id] && tieneInfo(a.id)
                ? `<tr><td class="info" colspan="${px.length}">${esc(infoAlumnos[a.id].trim())}</td></tr>` : '');
        }).join('');
        const media = notaFinalMedia();
        const hayNotas = cols.some(c => getCelda('__nota__', c.id));
        w.document.write(`<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>${esc(grupo.nombre)} — ${esc(hoja?.nombre)}</title>
<style>
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: Arial, sans-serif; color: #222; max-width: ${horizontal ? 277 : 190}mm; margin: 0 auto; padding: 12px; }
  h1 { font-size: 17px; color: #1565C0; margin: 0 0 8px; }
  h1 small { font-size: 12px; font-weight: 400; color: #666; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: ${letra}px; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; }
  th { background: #1976D2; color: white; padding: 5px 3px; border: 1px solid #1565C0; overflow-wrap: anywhere; }
  th small { display: block; font-weight: 400; font-size: 0.85em; }
  td { padding: 4px 3px; border: 1px solid #d5dbe6; text-align: center; overflow-wrap: anywhere; }
  .izq { text-align: left; padding-left: 6px; font-weight: 500; }
  .par td { background: #f5f7fa; }
  .final { white-space: nowrap; }
  .badge { font-size: 0.85em; font-weight: 700; padding: 0 3px; border-radius: 4px; }
  .info { text-align: left; white-space: pre-wrap; background: #f5f9ff; padding: 5px 8px 6px 18px; }
  .media td { background: #e8f0fe; color: #1565C0; font-weight: 700; }
  .notas td { background: #fffde7; color: #856404; }
  button { display: block; margin: 0 auto 12px; padding: 10px 28px; background: #1565C0; color: white; border: none; border-radius: 8px; font-size: 15px; font-weight: 700; cursor: pointer; }
  @page { size: A4 ${horizontal ? 'landscape' : 'portrait'}; margin: 10mm; }
  @media print { button { display: none; } body { padding: 0; max-width: none; } }
</style></head><body>
<button onclick="window.print()">🖨 Imprimir</button>
<h1>${esc(grupo.nombre)} · ${esc(hoja?.nombre)} <small>· ${alumnos.length} alumnos · ${new Date().toLocaleDateString('es-ES')}</small></h1>
<table><colgroup>${px.map(x => `<col style="width:${(x * 100 / total).toFixed(2)}%">`).join('')}</colgroup>
<thead><tr><th class="izq">Nombre</th>${ocultarGrupo ? '' : '<th>Grupo</th>'}${cols.map(c => {
            const exam = c.recuperaDe ? columnas.find(x => x.id === c.recuperaDe) : null;
            const sub = exam ? `♻ Recupera ${exam.header}` : c.esFormula ? c.formula : c.porcentaje ? `${c.porcentaje} %` : '';
            return `<th>${esc(c.header)}${sub ? `<small>${esc(sub)}</small>` : ''}</th>`;
        }).join('')}<th style="background:#0d47a1">Nota Final</th></tr></thead>
<tbody>${filas}
<tr class="media"><td class="izq">MEDIA CLASE</td>${ocultarGrupo ? '' : '<td></td>'}${cols.map(c => `<td>${esc(mediaCol(c) || '—')}</td>`).join('')}<td class="final">${esc(media || '—')}${badge(media)}</td></tr>
${hayNotas ? `<tr class="notas"><td class="izq">NOTAS</td>${ocultarGrupo ? '' : '<td></td>'}${cols.map(c => `<td>${esc(getCelda('__nota__', c.id))}</td>`).join('')}<td></td></tr>` : ''}
</tbody></table></body></html>`);
        w.document.close();
    };

    // ── Render cabecera de columna ────────────────────────────────────────────
    const renderTh = (col, colIdx) => {
        if (col.oculta) {
            return (
                <th key={col.id}
                    style={{ ...tt.thDin, minWidth:24, maxWidth:24, width:24, padding:'4px 2px', cursor:'pointer' }}
                    title={`[${col.num}] ${col.header} — clic para mostrar`}
                    onClick={() => actualizarColumna(col.id, { oculta: false })}>
                    <div style={{ writingMode:'vertical-rl', transform:'rotate(180deg)', fontSize:'0.6rem', lineHeight:1.1, userSelect:'none' }}>
                        {col.header.slice(0, 8)}
                    </div>
                    <ChevronRight size={9} style={{ marginTop:3 }}/>
                </th>
            );
        }
        const estrecha = anchosFijos && anchoDe(col.id) < 84;
        return (
            <th key={col.id} data-ancho={col.id} title={estrecha ? `#${col.num} ${col.header} — ensancha la columna para ver sus botones` : undefined}
                style={{ ...tt.thDin, minWidth:130, verticalAlign:'top', ...(estrecha ? { padding:'8px 2px' } : {}) }}>
                {tiradorAncho(col.id)}
                {/* Número global */}
                <div style={{ fontSize:'0.62rem', opacity:0.55, textAlign:'center', marginBottom:2, letterSpacing:1 }}>
                    #{col.num}
                </div>
                {/* Nombre editable */}
                {editHeader === col.id ? (
                    <input autoFocus value={tempHeader}
                        onChange={e => setTempHeader(e.target.value)}
                        onBlur={() => { actualizarColumna(col.id, { header: tempHeader || col.header }); setEditHeader(null); }}
                        onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === 'Escape') {
                                actualizarColumna(col.id, { header: tempHeader || col.header });
                                setEditHeader(null);
                            }
                        }}
                        style={{ background:'rgba(255,255,255,0.2)', border:'none', borderBottom:'2px solid white', color:'white', fontWeight:700, fontSize:'0.8rem', width:'90%', outline:'none', padding:'2px 4px', textAlign:'center' }}
                    />
                ) : (
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:4, cursor:'pointer', marginBottom:5 }}
                        onClick={() => { setEditHeader(col.id); setTempHeader(col.header); }}>
                        {col.header}
                        <Edit2 size={10} style={{ opacity:0.6 }}/>
                    </div>
                )}

                {/* % peso o fórmula */}
                {col.esFormula ? (
                    <input
                        value={col.formula}
                        onChange={e => actualizarColumna(col.id, { formula: e.target.value })}
                        placeholder="MAX(1,5)"
                        title="Fórmulas: PROMEDIO(1,2), MAX(1,5), MIN(2,7) — número de columna global"
                        style={tt.formulaInput}
                    />
                ) : col.recuperaDe !== undefined && col.recuperaDe !== null ? (
                    <div style={{ marginBottom:4 }}>
                        <div style={{ fontSize:'0.6rem', opacity:0.8, marginBottom:2 }}>♻ Recupera:</div>
                        <select
                            value={col.recuperaDe}
                            onChange={e => actualizarColumna(col.id, { recuperaDe: e.target.value })}
                            title="En la nota final, el examen cuenta con la nota más alta entre el examen y esta recuperación"
                            style={tt.recupSelect}>
                            <option value="" style={{ color:'#000' }}>— elige examen —</option>
                            {columnas.filter(c => c.id !== col.id && !c.recuperaDe).map(c => (
                                <option key={c.id} value={c.id} style={{ color:'#000' }}>#{c.num} {c.header}</option>
                            ))}
                        </select>
                    </div>
                ) : (
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:3, marginBottom:4 }}>
                        <span style={{ fontSize:'0.62rem', opacity:0.75 }}>%</span>
                        <input
                            type="number" min={0} max={100}
                            value={col.porcentaje ?? ''}
                            onChange={e => {
                                const v = e.target.value === '' ? null
                                    : Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
                                actualizarColumna(col.id, { porcentaje: v });
                            }}
                            placeholder="—"
                            title="Peso en nota final (vacío = no cuenta)"
                            style={tt.pctInput}
                        />
                    </div>
                )}

                {/* Botones */}
                <div style={{ display: estrecha ? 'none' : 'flex', gap:2, justifyContent:'center', marginTop:3, flexWrap:'wrap' }}>
                    <button onClick={() => moverColumna(col.id, -1)} title="Mover izquierda"
                        disabled={colIdx === 0} style={{ ...tt.thBtn, opacity: colIdx === 0 ? 0.3 : 1 }}>
                        <ChevronLeft size={10}/>
                    </button>
                    <button onClick={() => moverColumna(col.id, 1)} title="Mover derecha"
                        disabled={colIdx === columnas.length - 1}
                        style={{ ...tt.thBtn, opacity: colIdx === columnas.length - 1 ? 0.3 : 1 }}>
                        <ChevronRight size={10}/>
                    </button>
                    <button onClick={() => actualizarColumna(col.id, { esFormula: !col.esFormula })}
                        title={col.esFormula ? 'Modo valor manual' : 'Modo fórmula'}
                        style={{ ...tt.thBtn, background: col.esFormula ? 'rgba(243,156,18,0.55)' : 'rgba(255,255,255,0.15)', fontSize:'0.75rem', fontWeight:700 }}>
                        ƒ
                    </button>
                    {!col.esFormula && (
                        <button
                            onClick={() => actualizarColumna(col.id, col.recuperaDe != null
                                ? { recuperaDe: null }
                                : { recuperaDe: '', porcentaje: null })}
                            title={col.recuperaDe != null ? 'Quitar modo recuperación' : 'Convertir en recuperación de un examen (cuenta la nota más alta)'}
                            style={{ ...tt.thBtn, background: col.recuperaDe != null ? 'rgba(46,204,113,0.6)' : 'rgba(255,255,255,0.15)', fontSize:'0.7rem', fontWeight:700 }}>
                            ♻
                        </button>
                    )}
                    {!col.esFormula && (
                        <button onClick={() => convertirSobre10(col)}
                            title="Convertir las notas de esta columna a nota sobre 10"
                            style={{ ...tt.thBtn, fontSize:'0.62rem', fontWeight:700, width:'auto', padding:'0 4px' }}>
                            /10
                        </button>
                    )}
                    <button onClick={() => actualizarColumna(col.id, { oculta: true })} title="Ocultar" style={tt.thBtn}>
                        <EyeOff size={10}/>
                    </button>
                    <button onClick={() => eliminarColumna(col.id)} title="Eliminar"
                        style={{ ...tt.thBtn, background:'rgba(231,76,60,0.45)' }}>
                        <X size={10}/>
                    </button>
                </div>
            </th>
        );
    };

    const hayPorcentajes = columnas.some(c => c.porcentaje != null && Number(c.porcentaje) > 0);
    const totalPct = columnas.reduce((s, c) => s + (Number(c.porcentaje) || 0), 0);
    const todasLasColumnas = hojas.flatMap(h => h.columnas.map(c => ({ ...c, hojaNombre: h.nombre })));

    return (
        <div className={pantallaCompleta ? 'gt-completa' : undefined}>
            <style>{`
                .gt-completa { position: fixed; inset: 0; z-index: 2500; background: #e3f2fd; padding: 10px 14px; box-sizing: border-box; overflow: auto; display: flex; flex-direction: column; }
                .gt-completa > * { flex-shrink: 0; }
                .gt-tabla { width: 100%; }
                .gt-tirador { position: absolute; top: 0; right: 0; bottom: 0; width: 8px; cursor: col-resize; touch-action: none; z-index: 1; border-right: 2px solid rgba(255,255,255,0.18); }
                .gt-tirador:hover, .gt-tirador:active { border-right-color: #ffeb3b; background: rgba(255,235,59,0.25); }
                .gt-fija th { overflow: hidden; overflow-wrap: anywhere; }
                .gt-fija td { overflow: hidden; text-overflow: ellipsis; }
                .gt-fija td[colspan] { overflow: visible; }
                .gt-fija th input, .gt-fija th select { max-width: 100%; box-sizing: border-box; min-width: 0; }
                .gt-fija .gt-texto { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
                @media (min-width: 1024px) {
                    .gt-marco { overflow-y: hidden; }
                    .gt-tabla thead th { z-index: 4; top: var(--gt-top, 0px) !important; }
                    .gt-tabla .gt-nombre { position: sticky; left: 0; z-index: 3; box-shadow: 1px 0 0 #dfe4ee; }
                    .gt-tabla thead .gt-nombre { z-index: 5; }
                }
            `}</style>
            {/* ── Pestañas de hojas ── */}
            <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:14, borderBottom:'2px solid #e0e4f0', paddingBottom:0, flexWrap:'wrap' }}>
                {hojas.map((h, i) => (
                    <div key={h.id} style={{ display:'flex', alignItems:'center' }}>
                        {editHojaNombre === i ? (
                            <input autoFocus value={tempNombreHoja}
                                onChange={e => setTempNombreHoja(e.target.value)}
                                onBlur={() => {
                                    if (tempNombreHoja.trim()) {
                                        setHojas(prev => prev.map((hh, ii) => ii === i ? { ...hh, nombre: tempNombreHoja.trim() } : hh));
                                        setIsDirty(true);
                                    }
                                    setEditHojaNombre(null);
                                }}
                                onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); }}
                                style={{ padding:'5px 8px', borderRadius:'8px 8px 0 0', border:'2px solid #1565C0', borderBottom:'none', fontSize:'0.82rem', width:130 }}
                            />
                        ) : (
                            <button
                                onClick={() => setHojaIdx(i)}
                                onDoubleClick={() => { setEditHojaNombre(i); setTempNombreHoja(h.nombre); }}
                                title="Clic: cambiar · Doble clic: renombrar"
                                style={{
                                    padding:'6px 14px', borderRadius:'8px 8px 0 0', border:'none',
                                    borderBottom: i === hojaIdx ? '2px solid #1565C0' : '2px solid transparent',
                                    cursor:'pointer', background: i === hojaIdx ? '#1565C0' : '#e8f0fe',
                                    color: i === hojaIdx ? 'white' : '#1565C0',
                                    fontWeight: i === hojaIdx ? 700 : 400, fontSize:'0.82rem',
                                    display:'flex', alignItems:'center', gap:5
                                }}>
                                {h.nombre}
                                {i === hojaIdx && hojas.length > 1 && (
                                    <>
                                        {i > 0 && (
                                            <span onClick={e => { e.stopPropagation(); moverHoja(i, -1); }}
                                                style={{ marginLeft:3, opacity:0.7, lineHeight:1, cursor:'pointer' }}
                                                title="Mover hoja a la izquierda">
                                                <ChevronLeft size={11}/>
                                            </span>
                                        )}
                                        {i < hojas.length - 1 && (
                                            <span onClick={e => { e.stopPropagation(); moverHoja(i, 1); }}
                                                style={{ marginLeft:1, opacity:0.7, lineHeight:1, cursor:'pointer' }}
                                                title="Mover hoja a la derecha">
                                                <ChevronRight size={11}/>
                                            </span>
                                        )}
                                        <span onClick={e => { e.stopPropagation(); eliminarHoja(i); }}
                                            style={{ marginLeft:3, opacity:0.7, lineHeight:1, cursor:'pointer' }}
                                            title="Eliminar hoja">
                                            <X size={11}/>
                                        </span>
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                ))}
                <button onClick={añadirHoja}
                    style={{ padding:'6px 12px', borderRadius:'8px 8px 0 0', border:'2px dashed #1565C0',
                        borderBottom:'none', background:'transparent', color:'#1565C0',
                        cursor:'pointer', fontSize:'0.82rem', fontWeight:700 }}>
                    + Hoja
                </button>
            </div>

            {/* Barra de herramientas */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16, flexWrap:'wrap', gap:10 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <h3 style={{ margin:0, color:'#2c3e50', fontSize:'1.05rem' }}>
                        <Users size={16} style={{ verticalAlign:'middle', marginRight:6 }} color="#1565C0"/>
                        {grupo.nombre}
                        <span style={{ color:'#7f8c8d', fontWeight:400 }}> · {alumnos.length} alumnos</span>
                    </h3>
                    {hayPorcentajes && (
                        <span style={{
                            fontSize:'0.72rem', padding:'2px 8px', borderRadius:20,
                            background: totalPct === 100 ? '#e8f5e9' : '#fff3e0',
                            color: totalPct === 100 ? '#2e7d32' : '#e65100',
                            fontWeight:600, border: `1px solid ${totalPct===100?'#a5d6a7':'#ffcc80'}`
                        }}>
                            Σ% = {totalPct}%{totalPct !== 100 ? ' ≠ 100' : ' ✓'}
                        </span>
                    )}
                </div>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    <button onClick={() => setPantallaCompleta(v => !v)} style={bt.secondary}
                        title={pantallaCompleta ? 'Salir de la pantalla completa (Esc)' : 'Ver la tabla a pantalla completa'}>
                        {pantallaCompleta ? <><Minimize2 size={13}/> Salir</> : <><Maximize2 size={13}/> Pantalla completa</>}
                    </button>
                    {anchosFijos && (
                        <button onClick={() => guardarAnchos({})} style={bt.secondary} title="Volver a los anchos automáticos">
                            ↔ Anchos auto
                        </button>
                    )}
                    <button onClick={ocultarTodas} style={bt.secondary} title="Ocultar todas las columnas">
                        <EyeOff size={13}/> Ocultar todo
                    </button>
                    <button onClick={mostrarTodas} style={bt.secondary} title="Mostrar todas las columnas">
                        <Eye size={13}/> Mostrar todo
                    </button>
                    <button onClick={() => setModalAgrupacion(true)} style={bt.secondary}>
                        🗂 Agrupaciones
                    </button>
                    <button onClick={() => setModalInforme(true)} style={bt.secondary} title="Crear un informe PDF filtrando alumnos por nota">
                        📄 Informe PDF
                    </button>
                    <button onClick={imprimirTabla} style={bt.secondary} title="Imprimir la tabla como la estás viendo: hoja, orden, columnas visibles, anchos y cuadros de información abiertos">
                        <Printer size={13}/> Imprimir tabla
                    </button>
                    <button onClick={imprimirTodas} style={bt.secondary} title="Imprimir la información (i) de todos los alumnos que la tengan">
                        <Printer size={13}/> Info alumnos
                    </button>
                    <button onClick={añadirColumna} style={bt.primary}>
                        <Plus size={14}/> Columna
                    </button>
                    <button onClick={exportar} style={bt.secondary}>⬇ .xlsx</button>
                    {sinGuardar && !guardando && !guardadoOk && (
                        <span style={{ fontSize:'0.75rem', color:'#e65100', fontWeight:600, alignSelf:'center' }}>
                            ● Sin guardar
                        </span>
                    )}
                    <button onClick={guardar} disabled={guardando}
                        style={{ ...bt.save, background: guardadoOk ? '#27ae60' : sinGuardar ? '#e65100' : '#1565C0' }}>
                        {guardadoOk
                            ? <><CheckCircle size={14}/> Guardado</>
                            : guardando ? 'Guardando…'
                            : <><Save size={14}/> Guardar</>}
                    </button>
                </div>
            </div>

            {ocultas.length > 0 && (
                <div style={{ background:'#fff8e1', border:'1px solid #ffe082', borderRadius:12, padding:'10px 14px', marginBottom:12, fontSize:'0.82rem', color:'#6b4f00' }}>
                    Hay notas antiguas que no se ven en la tabla: <b>{ocultas.map(o => `${o.header} (${Object.keys(o.valores).length})`).join(', ')}</b>.
                    Puedes ponerlas en una hoja nueva, sin cambiar las demás ni la nota final.
                    <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:8 }}>
                        <button onClick={recuperarOcultas} style={bt.primary}>Recuperar en una hoja nueva</button>
                        <button onClick={() => setAvisoOcultas(false)} style={bt.secondary}>Ahora no</button>
                    </div>
                </div>
            )}

            {editCalif && (
                <div style={{ background:'#f5f9ff', border:'1px solid #bbdefb', borderRadius:12, padding:'12px 14px', marginBottom:12 }}>
                    <div style={{ fontWeight:700, color:'#1565C0', marginBottom:4 }}>Calificación del boletín · {grupo.nombre}</div>
                    <div style={{ fontSize:'0.78rem', color:'#555', marginBottom:10 }}>Nota mínima de cada nivel (por debajo de Suf es <b>In</b>). Se aplica solo a este grupo.</div>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:12, alignItems:'center' }}>
                        <span style={{ fontSize:'0.8rem', fontWeight:700, color:'#c62828' }}>In &lt; Suf</span>
                        {['Suf', 'Bi', 'Not', 'Sob'].map(k => {
                            const n = CALIF_NIVELES.find(x => x.k === k);
                            return (
                                <label key={k} style={{ display:'flex', alignItems:'center', gap:4, fontSize:'0.8rem', fontWeight:700, color:n.color }}>
                                    {k} ≥
                                    <input value={editCalif[k]} inputMode="decimal"
                                        onChange={e => { const val = e.target.value; setEditCalif(p => ({ ...p, [k]: val })); }}
                                        onKeyDown={e => { if (e.key === 'Enter') aplicarEditCalif(); }}
                                        style={{ width:52, padding:'4px 6px', borderRadius:6, border:`1px solid ${n.color}88`, textAlign:'center', fontFamily:'inherit' }}/>
                                </label>
                            );
                        })}
                        <label style={{ display:'flex', alignItems:'center', gap:4, fontSize:'0.8rem', color:'#555' }}>
                            <input type="checkbox" checked={calif.activa !== false} onChange={e => guardarCalif({ ...calif, activa: e.target.checked })}/>
                            Mostrar junto a la nota final
                        </label>
                    </div>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:10 }}>
                        <button onClick={aplicarEditCalif} style={bt.primary}>Guardar intervalos</button>
                        <button onClick={() => setEditCalif({ Suf:'5', Bi:'6', Not:'7', Sob:'9' })} style={bt.secondary}>Por defecto (5 · 6 · 7 · 9)</button>
                        <button onClick={() => setEditCalif(null)} style={bt.secondary}>Cerrar</button>
                    </div>
                </div>
            )}

            {/* Tabla */}
            <div ref={marcoRef} className="gt-marco" style={{ overflowX:'auto', borderRadius:12, background:'white', boxShadow:'0 2px 10px rgba(0,0,0,0.08)' }}>
                <table ref={tablaRef} className={`gt-tabla${anchosFijos ? ' gt-fija' : ''}`}
                    style={{ borderCollapse:'collapse', fontSize:'0.83rem', ...(anchosFijos ? { width: anchoTabla(), tableLayout:'fixed' } : { minWidth:300 }) }}>
                    {anchosFijos && (
                        <colgroup>
                            <col style={{ width: anchoDe('__nombre') }}/>
                            <col style={{ width: ocultarGrupo ? 24 : anchoDe('__grupo') }}/>
                            {columnas.map(c => <col key={c.id} style={{ width: c.oculta ? 24 : anchoDe(c.id) }}/>)}
                            <col style={{ width: anchoDe('__final') }}/>
                        </colgroup>
                    )}
                    <thead>
                        <tr style={{ background:'#1565C0' }}>
                            <th className="gt-nombre" data-ancho="__nombre" style={{ ...tt.thFijo, minWidth:180 }}>
                                {tiradorAncho('__nombre')}
                                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:6 }}>
                                    Nombre
                                    {ordenManual && (
                                        <button onClick={ordenarAZ} title="Volver al orden alfabético" style={{ ...tt.thBtn, fontSize:'0.68rem' }}>A-Z</button>
                                    )}
                                </div>
                            </th>
                            {ocultarGrupo ? (
                                <th style={{ ...tt.thFijo, minWidth:24, maxWidth:24, width:24, padding:'4px 2px', cursor:'pointer' }}
                                    title="Grupo — clic para mostrar"
                                    onClick={() => toggleOcultarGrupo(false)}>
                                    <div style={{ writingMode:'vertical-rl', transform:'rotate(180deg)', fontSize:'0.6rem', lineHeight:1.1, userSelect:'none' }}>Grupo</div>
                                    <ChevronRight size={9} style={{ marginTop:3 }}/>
                                </th>
                            ) : (
                                <th data-ancho="__grupo" style={{ ...tt.thFijo, minWidth:80 }}>
                                    {tiradorAncho('__grupo')}
                                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:4 }}>
                                        Grupo
                                        <button onClick={() => toggleOcultarGrupo(true)} title="Ocultar columna Grupo"
                                            style={{ ...tt.thBtn, background:'rgba(255,255,255,0.2)' }}>
                                            <EyeOff size={10}/>
                                        </button>
                                    </div>
                                </th>
                            )}
                            {columnas.map((col, colIdx) => renderTh(col, colIdx))}
                            <th data-ancho="__final" style={tt.thMedia}>
                                {tiradorAncho('__final')}
                                Nota Final
                                {hayPorcentajes && (
                                    <div style={{ fontSize:'0.62rem', opacity:0.8, fontWeight:400 }}>ponderada</div>
                                )}
                                <button onClick={() => setEditCalif(editCalif ? null : { Suf: String(calif.Suf), Bi: String(calif.Bi), Not: String(calif.Not), Sob: String(calif.Sob) })}
                                    title="Configurar In / Suf / Bi / Not / Sob de este grupo"
                                    style={{ display:'block', margin:'4px auto 0', border:'none', borderRadius:5, cursor:'pointer', color:'white', background:'rgba(255,255,255,0.2)', fontSize:'0.6rem', padding:'2px 6px', fontFamily:'inherit', whiteSpace:'nowrap' }}>
                                    ⚙ In·Suf·Bi·Not·Sob
                                </button>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {alumnos.map((a, i) => {
                            const nf = notaFinal(a.id);
                            return (
                                <React.Fragment key={a.id}>
                                <tr style={{ background: i%2===0 ? 'white' : '#f8f9fa' }}>
                                    <td className="gt-nombre" style={{ ...tt.tdFijo, background: i%2===0 ? 'white' : '#f8f9fa' }}>
                                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                                    <div style={{ display:'flex', flexDirection:'column', flexShrink:0 }}>
                                        <button onClick={() => moverAlumno(i, -1)} disabled={i === 0}
                                            title="Subir fila" aria-label={`Subir a ${a.nombre}`}
                                            style={{ ...tt.btnFila, opacity: i === 0 ? 0.25 : 1, cursor: i === 0 ? 'default' : 'pointer' }}>
                                            <ChevronUp size={13}/>
                                        </button>
                                        <button onClick={() => moverAlumno(i, 1)} disabled={i === alumnos.length - 1}
                                            title="Bajar fila" aria-label={`Bajar a ${a.nombre}`}
                                            style={{ ...tt.btnFila, opacity: i === alumnos.length - 1 ? 0.25 : 1, cursor: i === alumnos.length - 1 ? 'default' : 'pointer' }}>
                                            <ChevronDown size={13}/>
                                        </button>
                                    </div>
                                    <div className="gt-texto" style={{ flex:1 }}>
                                    {editAlumno === a.id ? (
                                        <input
                                            autoFocus
                                            value={tempNombreAlumno}
                                            onChange={e => setTempNombreAlumno(e.target.value)}
                                            onBlur={() => {
                                                const n = tempNombreAlumno.trim();
                                                if (n && n !== a.nombre) {
                                                    setAlumnos(prev => prev.map(al => al.id === a.id ? { ...al, nombre: n } : al));
                                                    setIsDirty(true);
                                                }
                                                setEditAlumno(null);
                                            }}
                                            onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); }}
                                            style={{ ...tt.cellInput, fontWeight:500, width:'100%' }}
                                        />
                                    ) : (
                                        <div style={{ display:'flex', alignItems:'center', gap:4, cursor:'pointer' }}
                                            onClick={() => { setEditAlumno(a.id); setTempNombreAlumno(a.nombre); }}>
                                            <span className="gt-texto" title={a.nombre}>{a.nombre}</span>
                                            <Edit2 size={10} style={{ opacity:0.35, flexShrink:0 }}/>
                                        </div>
                                    )}
                                    </div>
                                    <button onClick={() => setInfoAbierta(prev => ({ ...prev, [a.id]: !prev[a.id] }))}
                                        title={infoAbierta[a.id] ? 'Ocultar información' : tieneInfo(a.id) ? 'Ver información del alumno' : 'Añadir información (faltas, incidencias, pendientes…)'}
                                        aria-label={`Información de ${a.nombre}`} aria-expanded={!!infoAbierta[a.id]}
                                        style={{ ...tt.btnInfo, ...(tieneInfo(a.id) ? { background:'#1565C0', color:'white', border:'1px solid #1565C0' } : {}) }}>
                                        <Info size={13}/>
                                    </button>
                                    </div>
                                </td>
                                    {ocultarGrupo
                                        ? <td style={tt.tdOculto}/>
                                        : <td style={{ ...tt.tdFijo, color:'#7f8c8d', textAlign:'center' }}>{a.grupo}</td>}
                                    {columnas.map(col => {
                                        if (col.oculta) return <td key={col.id} style={tt.tdOculto}/>;
                                        if (col.esFormula) {
                                            const val = evaluarFormula(col.formula || '', a.id);
                                            return (
                                                <td key={col.id} style={{ ...tt.tdMedia, background: i%2===0?'white':'#f8f9fa' }}>
                                                    <span style={{ color:'#6d28d9', fontWeight:600 }}>{val || '—'}</span>
                                                </td>
                                            );
                                        }
                                        const mejora = col.recuperaDe && recupMejora(a.id, col);
                                        const activa = !arrastre && celdaActiva?.fila === i && celdaActiva?.colId === col.id;
                                        const enRango = enRangoArrastre(i, col.id);
                                        return (
                                            <td key={col.id} data-fila={i} data-col={col.id}
                                                style={{ ...tt.tdEdit, position:'relative',
                                                    ...(enRango ? { background:'#e3f2fd', outline:'2px dashed #1565C0', outlineOffset:-2 } : {}) }}>
                                                <input
                                                    value={getCelda(a.id, col.id)}
                                                    onChange={e => setCelda(a.id, col.id, e.target.value)}
                                                    onFocus={() => setCeldaActiva({ fila: i, colId: col.id })}
                                                    inputMode="decimal"
                                                    title={mejora ? 'Esta recuperación mejora la nota del examen: es la que cuenta' : undefined}
                                                    style={mejora ? { ...tt.cellInput, background:'#e8f5e9', color:'#2e7d32', fontWeight:700 } : tt.cellInput}
                                                />
                                                {activa && (
                                                    <div
                                                        onPointerDown={e => empezarArrastre(e, i, col.id)}
                                                        onDoubleClick={() => rellenarColumna(col.id, i, alumnos.length - 1)}
                                                        title="Arrastra para copiar este valor en otras filas (doble clic: hasta el final)"
                                                        style={tt.tirador}
                                                    />
                                                )}
                                            </td>
                                        );
                                    })}
                                    <td style={tt.tdMedia}>
                                        {nf === '' ? '—' : (
                                            <span style={{ whiteSpace:'nowrap' }}>
                                                <span style={{ fontWeight:700, color: parseFloat(nf)>=calif.Suf ? '#27ae60' : '#e74c3c' }}>
                                                    {nf}
                                                </span>
                                                {calif.activa && <BadgeCalif nota={nf} cfg={calif}/>}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                                {infoAbierta[a.id] && (
                                    <tr>
                                        <td colSpan={3 + columnas.length} style={{ padding:'8px 12px 12px', background:'#f5f9ff', borderBottom:'1px solid #bbdefb' }}>
                                            <div style={{ position:'sticky', left:12, width:'min(1000px, 78vw)' }}>
                                                <textarea id={`info-${a.id}`} autoFocus
                                                    value={infoAlumnos[a.id] || ''}
                                                    onChange={e => setInfo(a.id, e.target.value)}
                                                    onBlur={() => guardarInfo(a.id)}
                                                    rows={Math.min(12, Math.max(4, (infoAlumnos[a.id] || '').split('\n').length + 1))}
                                                    placeholder={`Información de ${a.nombre}: faltas, incidencias, materias pendientes…`}
                                                    style={{ width:'100%', boxSizing:'border-box', padding:'8px 10px', borderRadius:8, border:'1px solid #90caf9', fontFamily:'inherit', fontSize:'0.85rem', lineHeight:1.45, resize:'vertical', color:'#2c3e50', background:'white' }}/>
                                                <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginTop:4 }}>
                                                    {['Faltas', 'Incidencias', 'Materias pendientes'].map(t => (
                                                        <button key={t} onClick={() => añadirApartado(a.id, t)} style={tt.btnPanel}>+ {t}</button>
                                                    ))}
                                                    <button onClick={() => imprimirInfoAlumnos(grupo, [a], infoAlumnos)} disabled={!tieneInfo(a.id)}
                                                        style={{ ...tt.btnPanel, marginLeft:'auto', opacity: tieneInfo(a.id) ? 1 : 0.4 }}>
                                                        <Printer size={12}/> Imprimir
                                                    </button>
                                                    <button onClick={() => setInfoAbierta(prev => ({ ...prev, [a.id]: false }))} style={tt.btnPanel}>
                                                        <X size={12}/> Cerrar
                                                    </button>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                                </React.Fragment>
                            );
                        })}

                        {/* Separador */}
                        <tr>
                            <td colSpan={3 + columnas.length}
                                style={{ background:'#e8f0fe', height:4, padding:0 }}/>
                        </tr>

                        {/* Media clase */}
                        <tr style={{ background:'#e8f0fe', fontWeight:700 }}>
                            <td className="gt-nombre" style={{ ...tt.tdFijo, background:'#e8f0fe', color:'#1565C0', fontSize:'0.8rem' }}>MEDIA CLASE</td>
                            {ocultarGrupo ? <td style={tt.tdOculto}/> : <td style={tt.tdFijo}></td>}
                            {columnas.map(col =>
                                col.oculta
                                    ? <td key={col.id} style={tt.tdOculto}/>
                                    : <td key={col.id} style={{ ...tt.tdMedia, color:'#1565C0' }}>
                                        {mediaCol(col) || '—'}
                                      </td>
                            )}
                            <td style={{ ...tt.tdMedia, color:'#1565C0', fontWeight:700 }}>
                                {notaFinalMedia() || '—'}
                                {calif.activa && <BadgeCalif nota={notaFinalMedia()} cfg={calif}/>}
                            </td>
                        </tr>

                        {/* Notas libres */}
                        <tr style={{ background:'#fffde7' }}>
                            <td className="gt-nombre" style={{ ...tt.tdFijo, background:'#fffde7', color:'#856404', fontSize:'0.78rem' }}>NOTAS</td>
                            {ocultarGrupo ? <td style={tt.tdOculto}/> : <td style={tt.tdFijo}></td>}
                            {columnas.map(col =>
                                col.oculta
                                    ? <td key={col.id} style={tt.tdOculto}/>
                                    : <td key={col.id} style={tt.tdEdit}>
                                        <input
                                            value={getCelda('__nota__', col.id)}
                                            onChange={e => setCelda('__nota__', col.id, e.target.value)}
                                            placeholder="…"
                                            style={{ ...tt.cellInput, background:'#fffde7', color:'#856404' }}
                                        />
                                      </td>
                            )}
                            <td style={tt.tdMedia}></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Leyenda fórmulas */}
            <div style={{ marginTop:10, fontSize:'0.72rem', color:'#95a5a6' }}>
                Fórmulas (número de columna): <code>PROMEDIO(1,2)</code> · <code>MAX(1,5)</code> · <code>MIN(2,7)</code>
                {' · referencias cruzadas entre hojas'}
                <br/>
                Notas con coma o punto (7,5 o 7.5) · <strong>/10</strong> convierte una columna a nota sobre 10 · <strong>♻</strong> marca una columna como recuperación de un examen: en la nota final cuenta la más alta de las dos
                {todasLasColumnas.length > 0 && (
                    <details style={{ marginTop:4 }}>
                        <summary style={{ cursor:'pointer', color:'#7f8c8d' }}>Ver columnas disponibles ({todasLasColumnas.length})</summary>
                        <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginTop:6 }}>
                            {todasLasColumnas.map(c => (
                                <span key={c.id} style={{ background:'#e8f0fe', padding:'2px 7px', borderRadius:4, fontSize:'0.7rem', color:'#1565C0' }}>
                                    <strong>#{c.num}</strong> {c.header}
                                    <span style={{ opacity:0.55 }}> ({c.hojaNombre})</span>
                                </span>
                            ))}
                        </div>
                    </details>
                )}
            </div>

            <style>{`@keyframes spin { 100%{ transform:rotate(360deg); } }`}</style>

            {modalInforme && (
                <InformeNotasPDF
                    grupo={grupo}
                    hojas={hojas}
                    hojaIdx={hojaIdx}
                    alumnos={alumnos}
                    valorDe={(h, alumnoId, col, conRecup) => conRecup
                        ? valorConRecup(h, alumnoId, col)
                        : aNum(col.esFormula ? evaluarFormula(col.formula || '', alumnoId) : getCeldaEnHoja(h, alumnoId, col.id))}
                    notaFinalEnHoja={notaFinalEnHoja}
                    observacionesIniciales={obsInforme}
                    onGuardarObservaciones={async (obs) => {
                        setObsInforme(obs);
                        await updateDoc(doc(db, 'grupos_profesor', grupo.id), { observacionesInforme: obs });
                    }}
                    onClose={() => setModalInforme(false)}
                />
            )}

            {modalAgrupacion && (
                <ModalCrearAgrupacion
                    grupo={grupo}
                    alumnos={alumnos}
                    profesorUid={profesorUid}
                    onClose={() => setModalAgrupacion(false)}
                    onSaved={() => setModalAgrupacion(false)}
                />
            )}
        </div>
    );
}

// ─── Tab principal de Grupos ──────────────────────────────────────────────────
export default function GruposTab({ usuario, googleToken }) {
    const [grupos,           setGrupos]           = useState([]);
    const [cargando,         setCargando]         = useState(true);
    const [modalCrear,       setModalCrear]       = useState(false);
    const [grupoEditar,      setGrupoEditar]      = useState(null);
    const [subpestañaActiva, setSubpestañaActiva] = useState(null);
    const [borrando,         setBorrando]         = useState(null);
    const [confirmarBorrar,  setConfirmarBorrar]  = useState(null);
    const [hayCambios,       setHayCambios]       = useState(false);
    const [avisoTab,         setAvisoTab]         = useState(null); // id de pestaña a la que se quiere ir

    const tabsRef = useRef();
    const scrollTabs = (dir) =>
        tabsRef.current?.scrollBy({ left: dir * 180, behavior: 'smooth' });

    const cargar = useCallback(async () => {
        setCargando(true);
        try {
            const snap = await getDocs(query(
                collection(db, 'grupos_profesor'),
                where('profesorUid', '==', usuario.uid)
            ));
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            docs.sort((a, b) => (b.fechaCreacion?.seconds || 0) - (a.fechaCreacion?.seconds || 0));
            setGrupos(docs);
            setSubpestañaActiva(prev => {
                if (prev && docs.some(g => g.id === prev)) return prev;
                return docs[0]?.id || null;
            });
        } catch (e) { console.error(e); }
        setCargando(false);
    }, [usuario.uid]);

    useEffect(() => { cargar(); }, [cargar]);

    const borrar = async (id) => {
        setBorrando(id);
        try {
            await deleteDoc(doc(db, 'grupos_profesor', id));
            const restantes = grupos.filter(g => g.id !== id);
            setGrupos(restantes);
            if (subpestañaActiva === id) setSubpestañaActiva(restantes[0]?.id || null);
        } catch (e) { alert('Error: ' + e.message); }
        setBorrando(null); setConfirmarBorrar(null);
    };

    // Editar o crear un grupo recarga la tabla: no se permite con cambios sin guardar
    const siGuardado = (fn) => {
        if (hayCambios) { alert('Hay cambios sin guardar en este grupo. Pulsa «Guardar» primero para no perderlos.'); return; }
        fn();
    };

    const grupoActivo = grupos.find(g => g.id === subpestañaActiva);

    return (
        <div>
            {/* ── Barra de subpestañas con flechas ───────────────────────── */}
            <div style={{ display:'flex', alignItems:'stretch', borderBottom:'2px solid #e0e4f0', marginBottom:0 }}>

                {/* Flecha izquierda */}
                <button onClick={() => scrollTabs(-1)} style={bt.arrowTab} title="Desplazar izquierda">
                    <ChevronLeft size={16}/>
                </button>

                {/* Contenedor scrollable de tabs */}
                <div ref={tabsRef}
                    style={{ display:'flex', flex:1, overflowX:'hidden', overflowY:'hidden', gap:0, scrollBehavior:'smooth' }}>
                    {cargando ? (
                        <div style={{ padding:'10px 16px', color:'#95a5a6', fontSize:'0.85rem' }}>Cargando…</div>
                    ) : grupos.length === 0 ? (
                        <div style={{ padding:'10px 16px', color:'#bdc3c7', fontSize:'0.85rem' }}>Sin grupos →</div>
                    ) : grupos.map(g => (
                        <div key={g.id} style={{ display:'flex', alignItems:'center', flexShrink:0 }}>
                            <button
                                onClick={() => {
                                    if (g.id === subpestañaActiva) return;
                                    if (hayCambios) { setAvisoTab(g.id); return; }
                                    setSubpestañaActiva(g.id);
                                }}
                                style={{
                                    padding:'9px 14px', border:'none', background:'none', cursor:'pointer',
                                    fontWeight: subpestañaActiva===g.id ? 700 : 400,
                                    color: subpestañaActiva===g.id ? '#1565C0' : '#7f8c8d',
                                    borderBottom: subpestañaActiva===g.id ? '3px solid #1565C0' : '3px solid transparent',
                                    marginBottom:-2, fontSize:'0.88rem', whiteSpace:'nowrap', transition:'all 0.15s'
                                }}
                            >
                                👥 {g.nombre}
                                {subpestañaActiva === g.id && hayCambios && (
                                    <span style={{ marginLeft:4, color:'#e65100', fontSize:'0.75rem' }}>●</span>
                                )}
                                <span style={{ marginLeft:5, fontSize:'0.7rem', color:'#bdc3c7' }}>
                                    {g.alumnos?.length || 0}
                                </span>
                            </button>

                            {/* Editar / eliminar solo en la pestaña activa */}
                            {subpestañaActiva === g.id && (
                                <div style={{ display:'flex', gap:2, marginBottom:2, paddingRight:4 }}>
                                    <button onClick={() => siGuardado(() => setGrupoEditar(g))} title="Editar grupo"
                                        style={{ background:'none', border:'none', cursor:'pointer', color:'#f39c12', padding:'2px 4px' }}>
                                        <Edit2 size={12}/>
                                    </button>
                                    {confirmarBorrar === g.id ? (
                                        <>
                                            <button onClick={() => borrar(g.id)} disabled={borrando === g.id}
                                                style={{ padding:'2px 7px', borderRadius:5, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontSize:'0.73rem', fontWeight:700 }}>
                                                {borrando===g.id ? '…' : 'Eliminar'}
                                            </button>
                                            <button onClick={() => setConfirmarBorrar(null)}
                                                style={{ padding:'2px 7px', borderRadius:5, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.73rem' }}>
                                                No
                                            </button>
                                        </>
                                    ) : (
                                        <button onClick={() => setConfirmarBorrar(g.id)} title="Eliminar grupo"
                                            style={{ background:'none', border:'none', cursor:'pointer', color:'#e74c3c', padding:'2px 4px' }}>
                                            <Trash2 size={12}/>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Flecha derecha */}
                <button onClick={() => scrollTabs(1)} style={bt.arrowTab} title="Desplazar derecha">
                    <ChevronRight size={16}/>
                </button>

                {/* Botón crear */}
                <button onClick={() => siGuardado(() => setModalCrear(true))}
                    style={{ ...bt.primary, margin:'4px 8px', whiteSpace:'nowrap', flexShrink:0 }}>
                    <Plus size={14}/> Crear Grupo
                </button>
            </div>

            {/* ── Tabla del grupo activo ──────────────────────────────────── */}
            <div style={{ marginTop:20 }}>
                {cargando ? (
                    <div style={{ textAlign:'center', padding:'50px 0', color:'#95a5a6' }}>
                        <RefreshCw size={28} style={{ animation:'spin 1s linear infinite', display:'block', margin:'0 auto 12px' }}/>
                        Cargando grupos…
                    </div>
                ) : !grupoActivo ? (
                    <div style={{ background:'white', borderRadius:14, padding:'40px 20px', textAlign:'center', color:'#95a5a6', boxShadow:'0 2px 8px rgba(0,0,0,0.05)' }}>
                        <div style={{ fontSize:'2.5rem', marginBottom:10 }}>👥</div>
                        <div style={{ fontWeight:600, marginBottom:6 }}>Sin grupos todavía</div>
                        <div style={{ fontSize:'0.85rem' }}>Pulsa "Crear Grupo" para empezar.</div>
                    </div>
                ) : (
                    <TablaGrupo
                        key={grupoActivo.id}
                        grupo={grupoActivo}
                        profesorUid={usuario.uid}
                        onSaved={() => { setHayCambios(false); cargar(); }}
                        onDirtyChange={setHayCambios}
                    />
                )}
            </div>

            {/* ── Modal aviso cambios sin guardar ──────────────────────────── */}
            {avisoTab && (
                <div style={ms.overlay} onClick={() => setAvisoTab(null)}>
                    <div style={{ ...ms.panel, maxWidth:380, textAlign:'center' }} onClick={e => e.stopPropagation()}>
                        <div style={{ fontSize:'2rem', marginBottom:10 }}>⚠️</div>
                        <h3 style={{ margin:'0 0 10px', color:'#2c3e50' }}>Cambios sin guardar</h3>
                        <p style={{ color:'#7f8c8d', fontSize:'0.9rem', marginBottom:20 }}>
                            Hay cambios pendientes en este grupo. Si cambias de pestaña se perderán.
                        </p>
                        <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
                            <button
                                onClick={() => setAvisoTab(null)}
                                style={ms.btnSecundario}>
                                Volver a guardar
                            </button>
                            <button
                                onClick={() => {
                                    setSubpestañaActiva(avisoTab);
                                    setHayCambios(false);
                                    setAvisoTab(null);
                                }}
                                style={{ ...ms.btnGreen, background:'#e74c3c' }}>
                                Cambiar sin guardar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Modales ─────────────────────────────────────────────────── */}
            {(modalCrear || grupoEditar) && (
                <ModalCrearGrupo
                    profesorUid={usuario.uid}
                    grupoExistente={grupoEditar}
                    googleToken={googleToken}
                    onClose={() => { setModalCrear(false); setGrupoEditar(null); }}
                    onSaved={() => { setModalCrear(false); setGrupoEditar(null); cargar(); }}
                />
            )}

            <style>{`@keyframes spin { 100%{ transform:rotate(360deg); } }`}</style>
        </div>
    );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const ms = {
    overlay:      { position:'fixed', inset:0, zIndex:3000, background:'rgba(0,0,0,0.55)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 },
    panel:        { background:'white', borderRadius:20, width:'100%', maxWidth:560, padding:28, boxShadow:'0 20px 50px rgba(0,0,0,0.25)', maxHeight:'90vh', overflowY:'auto' },
    header:       { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 },
    closeBtn:     { background:'none', border:'none', cursor:'pointer', color:'#95a5a6', padding:4 },
    label:        { display:'block', fontSize:'0.75rem', fontWeight:700, color:'#7f8c8d', marginBottom:5, textTransform:'uppercase', letterSpacing:.5 },
    input:        { padding:'9px 12px', borderRadius:8, border:'1.5px solid #e0e4f0', fontSize:'0.9rem', outline:'none', width:'100%', boxSizing:'border-box', fontFamily:'inherit' },
    btnGreen:     { display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:9, border:'none', background:'#27ae60', color:'white', fontWeight:700, cursor:'pointer', fontSize:'0.88rem' },
    btnBlue:      { display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:9, border:'none', background:'#1565C0', color:'white', fontWeight:700, cursor:'pointer', fontSize:'0.88rem' },
    btnGoogle:    { display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:9, border:'1.5px solid #34a853', background:'white', color:'#188038', fontWeight:700, cursor:'pointer', fontSize:'0.88rem' },
    btnSecundario:{ padding:'9px 16px', borderRadius:9, border:'1px solid #bdc3c7', background:'white', color:'#7f8c8d', fontWeight:700, cursor:'pointer', fontSize:'0.88rem' },
    th:           { padding:'8px 10px', textAlign:'left', fontWeight:600, fontSize:'0.78rem', color:'#7f8c8d' },
    td:           { padding:'7px 10px', color:'#2c3e50' },
};

const bt = {
    primary:   { display:'flex', alignItems:'center', gap:6, padding:'8px 14px', borderRadius:9, border:'none', background:'#1565C0', color:'white', fontWeight:700, cursor:'pointer', fontSize:'0.85rem' },
    secondary: { display:'flex', alignItems:'center', gap:5, padding:'8px 12px', borderRadius:9, border:'1px solid #bdc3c7', background:'white', color:'#555', fontWeight:600, cursor:'pointer', fontSize:'0.82rem' },
    save:      { display:'flex', alignItems:'center', gap:6, padding:'8px 14px', borderRadius:9, border:'none', color:'white', fontWeight:700, cursor:'pointer', fontSize:'0.85rem', transition:'background 0.3s' },
    arrowTab:  { display:'flex', alignItems:'center', justifyContent:'center', padding:'0 6px', border:'none', background:'none', cursor:'pointer', color:'#95a5a6', flexShrink:0, transition:'color 0.15s' },
};

const tt = {
    thFijo:      { padding:'10px 12px', textAlign:'left', color:'white', fontWeight:700, fontSize:'0.8rem', background:'#1565C0', position:'sticky', top:0 },
    thDin:       { padding:'8px 6px', textAlign:'center', color:'white', fontWeight:700, fontSize:'0.8rem', background:'#1976D2', position:'sticky', top:0, verticalAlign:'middle' },
    thMedia:     { padding:'10px 8px', textAlign:'center', color:'white', fontWeight:700, fontSize:'0.8rem', background:'#0d47a1', position:'sticky', top:0, minWidth:90 },
    thBtn:       { display:'inline-flex', alignItems:'center', justifyContent:'center', padding:'2px 5px', borderRadius:4, border:'none', cursor:'pointer', color:'white', background:'rgba(255,255,255,0.2)', minWidth:20 },
    recupSelect: { width:'95%', fontSize:'0.66rem', padding:'2px', borderRadius:4, border:'1px solid rgba(46,204,113,0.7)', background:'rgba(0,0,0,0.25)', color:'white', outline:'none' },
    pctInput:    { width:40, fontSize:'0.72rem', padding:'2px 3px', borderRadius:4, border:'1px solid rgba(255,255,255,0.4)', background:'rgba(0,0,0,0.2)', color:'white', outline:'none', textAlign:'center' },
    formulaInput:{ width:'90%', fontSize:'0.68rem', padding:'3px 5px', borderRadius:4, border:'1px solid rgba(243,156,18,0.7)', background:'rgba(0,0,0,0.25)', color:'white', outline:'none', textAlign:'center', marginBottom:2, display:'block', margin:'0 auto 4px' },
    btnFila:     { display:'flex', padding:0, border:'none', background:'none', color:'#1565C0', lineHeight:1 },
    btnInfo:     { display:'flex', alignItems:'center', justifyContent:'center', width:22, height:22, padding:0, borderRadius:'50%', border:'1px solid #bdc3c7', background:'white', color:'#95a5a6', cursor:'pointer', flexShrink:0 },
    btnPanel:    { display:'flex', alignItems:'center', gap:4, padding:'4px 9px', borderRadius:7, border:'1px solid #90caf9', background:'white', color:'#1565C0', fontWeight:600, fontSize:'0.75rem', cursor:'pointer', fontFamily:'inherit' },
    tdFijo:      { padding:'7px 12px', borderBottom:'1px solid #f0f0f0', color:'#2c3e50', fontWeight:500, whiteSpace:'nowrap' },
    tdEdit:      { padding:'3px 4px', borderBottom:'1px solid #f0f0f0' },
    tirador:     { position:'absolute', right:1, bottom:1, width:9, height:9, background:'#1565C0', border:'1.5px solid white', borderRadius:2, cursor:'crosshair', touchAction:'none', zIndex:2, boxShadow:'0 0 0 1px #1565C0' },
    tdMedia:     { padding:'7px 8px', borderBottom:'1px solid #f0f0f0', textAlign:'center', fontSize:'0.85rem', color:'#555' },
    tdOculto:    { minWidth:24, maxWidth:24, width:24, padding:0, borderBottom:'1px solid #f0f0f0', background:'#f4f6f8' },
    cellInput:   { width:'100%', border:'none', borderRadius:4, padding:'5px 7px', fontSize:'0.83rem', textAlign:'center', background:'transparent', outline:'none', boxSizing:'border-box', color:'#2c3e50', fontFamily:'inherit' },
};

// ─── Tab de Agrupaciones (exportado para InformesJuegos2) ─────────────────────
export function AgrupacionesTab({ usuario }) {
    const [agrupaciones,  setAgrupaciones]  = useState([]);
    const [cargando,      setCargando]      = useState(true);
    const [editando,      setEditando]      = useState(null);
    const [confirmBorrar, setConfirmBorrar] = useState(null);
    const [borrando,      setBorrando]      = useState(null);

    const cargar = useCallback(async () => {
        setCargando(true);
        try {
            const snap = await getDocs(query(
                collection(db, 'agrupaciones_profesor'),
                where('profesorUid', '==', usuario.uid)
            ));
            const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }))
                .sort((a, b) => (b.fechaCreacion?.seconds || 0) - (a.fechaCreacion?.seconds || 0));
            setAgrupaciones(docs);
        } catch (e) { console.error(e); }
        setCargando(false);
    }, [usuario.uid]);

    useEffect(() => { cargar(); }, [cargar]);

    const borrar = async (id) => {
        setBorrando(id);
        try {
            await deleteDoc(doc(db, 'agrupaciones_profesor', id));
            setAgrupaciones(prev => prev.filter(a => a.id !== id));
        } catch (e) { alert('Error: ' + e.message); }
        setBorrando(null); setConfirmBorrar(null);
    };

    const verImprimir = (agr) => {
        const w = window.open('', '_blank');
        w.document.write(htmlImpresion(agr.titulo, agr.subgrupos || [], agr.grupoNombre));
        w.document.close();
    };

    const porGrupo = agrupaciones.reduce((acc, a) => {
        const k = a.grupoNombre || 'Sin grupo';
        if (!acc[k]) acc[k] = [];
        acc[k].push(a);
        return acc;
    }, {});

    if (cargando) return (
        <div style={{ textAlign:'center', padding:'50px 0', color:'#95a5a6' }}>
            <RefreshCw size={28} style={{ animation:'spin 1s linear infinite', display:'block', margin:'0 auto 12px' }}/>
            Cargando agrupaciones…
            <style>{`@keyframes spin{100%{transform:rotate(360deg);}}`}</style>
        </div>
    );

    return (
        <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h2 style={{ margin:0, color:'#2c3e50', fontSize:'1.3rem' }}>🗂 Agrupaciones guardadas</h2>
                <button onClick={cargar} style={bt.secondary}>
                    <RefreshCw size={13}/> Actualizar
                </button>
            </div>

            {agrupaciones.length === 0 ? (
                <div style={{ background:'white', borderRadius:14, padding:'40px 20px', textAlign:'center', color:'#95a5a6', boxShadow:'0 2px 8px rgba(0,0,0,0.05)' }}>
                    <div style={{ fontSize:'2.5rem', marginBottom:10 }}>🗂</div>
                    <div style={{ fontWeight:600, marginBottom:6 }}>Sin agrupaciones todavía</div>
                    <div style={{ fontSize:'0.85rem' }}>Ve a la pestaña Grupos, abre un grupo y usa el botón "🗂 Agrupaciones".</div>
                </div>
            ) : (
                Object.entries(porGrupo).map(([grupoNombre, agrs]) => (
                    <div key={grupoNombre} style={{ marginBottom:28 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
                            <span style={{ fontSize:'1rem' }}>👥</span>
                            <span style={{ fontWeight:700, color:'#2c3e50' }}>{grupoNombre}</span>
                            <span style={{ background:'#e8f0fe', color:'#1565C0', borderRadius:20, padding:'1px 8px', fontSize:'0.75rem', fontWeight:700 }}>{agrs.length}</span>
                        </div>
                        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                            {agrs.map(agr => (
                                <div key={agr.id} style={{ background:'white', borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', overflow:'hidden', border:'1px solid #f0f0f0' }}>
                                    {/* Cabecera de la agrupación */}
                                    <div style={{ padding:'12px 16px', display:'flex', alignItems:'center', gap:12, flexWrap:'wrap', borderBottom:'1px solid #f0f0f0' }}>
                                        <div style={{ flex:1 }}>
                                            <div style={{ fontWeight:700, color:'#1565C0', fontSize:'1rem' }}>{agr.titulo}</div>
                                            <div style={{ fontSize:'0.75rem', color:'#95a5a6', marginTop:2 }}>
                                                {agr.subgrupos?.length || 0} subgrupos
                                                {' · '}{agr.subgrupos?.reduce((s, sg) => s + (sg.miembros?.length || 0), 0) || 0} alumnos
                                                {agr.fechaCreacion?.seconds && ` · ${new Date(agr.fechaCreacion.seconds * 1000).toLocaleDateString('es-ES')}`}
                                            </div>
                                        </div>
                                        <div style={{ display:'flex', gap:6, flexShrink:0, flexWrap:'wrap' }}>
                                            <button onClick={() => verImprimir(agr)} style={{ ...bt.secondary, padding:'5px 10px', fontSize:'0.78rem' }}>
                                                🖨 Imprimir
                                            </button>
                                            <button onClick={() => setEditando(agr)}
                                                style={{ padding:'5px 10px', borderRadius:7, border:'none', background:'#fff8e1', color:'#f39c12', cursor:'pointer', fontWeight:600, fontSize:'0.78rem', display:'flex', alignItems:'center', gap:4 }}>
                                                <Edit2 size={12}/> Editar
                                            </button>
                                            {confirmBorrar === agr.id ? (
                                                <>
                                                    <button onClick={() => borrar(agr.id)} disabled={borrando === agr.id}
                                                        style={{ padding:'5px 10px', borderRadius:7, border:'none', background:'#e74c3c', color:'white', cursor:'pointer', fontWeight:700, fontSize:'0.78rem' }}>
                                                        {borrando === agr.id ? '…' : 'Confirmar'}
                                                    </button>
                                                    <button onClick={() => setConfirmBorrar(null)}
                                                        style={{ padding:'5px 8px', borderRadius:7, border:'1px solid #ddd', background:'white', cursor:'pointer', fontSize:'0.78rem' }}>
                                                        No
                                                    </button>
                                                </>
                                            ) : (
                                                <button onClick={() => setConfirmBorrar(agr.id)}
                                                    style={{ padding:'5px 8px', borderRadius:7, border:'1px solid #fdd', background:'#fdecea', color:'#e74c3c', cursor:'pointer' }}>
                                                    <Trash2 size={13}/>
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Preview de subgrupos */}
                                    <div style={{ padding:'10px 16px', display:'flex', flexWrap:'wrap', gap:8 }}>
                                        {(agr.subgrupos || []).map(sg => (
                                            <div key={sg.id} style={{ background:'#f0f4ff', borderRadius:8, padding:'7px 11px', minWidth:130, maxWidth:220 }}>
                                                <div style={{ fontWeight:700, color:'#1565C0', fontSize:'0.82rem', marginBottom:2 }}>{sg.nombre}</div>
                                                {sg.tarea && <div style={{ fontSize:'0.72rem', color:'#7f8c8d', fontStyle:'italic', marginBottom:4 }}>{sg.tarea}</div>}
                                                <div style={{ fontSize:'0.72rem', color:'#555', lineHeight:1.4 }}>
                                                    {(sg.miembros || []).join(' · ')}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}

            {editando && (
                <ModalCrearAgrupacion
                    grupo={{ id: editando.grupoId, nombre: editando.grupoNombre }}
                    alumnos={[]}
                    profesorUid={usuario.uid}
                    agrupacionExistente={editando}
                    onClose={() => setEditando(null)}
                    onSaved={() => { setEditando(null); cargar(); }}
                />
            )}

            <style>{`@keyframes spin{100%{transform:rotate(360deg);}}`}</style>
        </div>
    );
}
