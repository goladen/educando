// Utilidades comunes de los grupos de notas (colección grupos_profesor)
import { doc, runTransaction } from 'firebase/firestore';
import { db } from '../firebase';

const uid = () => Math.random().toString(36).slice(2, 10);

// Formato actual: hojas[{ id, nombre, columnas, celdas }].
// Formato antiguo: columnas y celdas en la raíz (se convierte en la 1ª hoja).
export const normalizarGrupo = (grupo) => {
    const completar = (cols) => (cols || []).map((c, i) => ({
        oculta: false, porcentaje: null, esFormula: false, formula: '', ...c, num: c.num ?? (i + 1)
    }));
    if (grupo.hojas?.length > 0) {
        return { ...grupo, hojas: grupo.hojas.map(h => ({ ...h, columnas: completar(h.columnas) })) };
    }
    return {
        ...grupo,
        hojas: [{ id: uid(), nombre: '1ª Evaluación', columnas: completar(grupo.columnas), celdas: grupo.celdas || {} }]
    };
};

// ── Evitar pisar cambios hechos en otra pestaña o dispositivo ────────────────
const ordenado = (v) => {
    if (Array.isArray(v)) return v.map(ordenado);
    if (v && typeof v === 'object') {
        return Object.fromEntries(Object.keys(v).sort().map(k => [k, ordenado(v[k])]));
    }
    return v;
};
// Alumnos y notas en un texto comparable (sin depender del orden de los campos)
export const huella = (g) => JSON.stringify(ordenado({
    hojas: g?.hojas || null, alumnos: g?.alumnos || [],
    ...(g?.hojas?.length ? {} : { columnas: g?.columnas || [], celdas: g?.celdas || {} })
}));

export class ConflictoGrupo extends Error {
    constructor() { super('El grupo ha cambiado en otra pestaña o dispositivo desde que lo abriste.'); }
}

// Lee el grupo y escribe en la misma transacción. Si ya no coincide con «base» lanza
// ConflictoGrupo sin escribir (base null = no comprobar). escribir(tx, ref, datos)
// puede devolver el resultado que interese a quien llama.
export const guardarGrupo = (grupoId, base, escribir) => runTransaction(db, async (tx) => {
    const ref = doc(db, 'grupos_profesor', grupoId);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error('Este grupo ya no existe.');
    const datos = snap.data();
    if (base !== null && huella(datos) !== base) throw new ConflictoGrupo();
    return escribir(tx, ref, datos);
});

// ── Notas en formato antiguo que la tabla no muestra ─────────────────────────
// «Agregar a grupo» guardaba en columnas/celdas de la raíz aunque el grupo ya tuviera
// hojas. Devuelve [{ header, valores: { alumnoId: nota } }] con lo que no está en ninguna hoja.
export const notasOcultas = (g) => {
    if (!g.hojas?.length || g.hojas.some(h => h.recuperada)) return [];
    const visibles = {};
    g.hojas.forEach(h => (h.columnas || []).forEach(c => { visibles[c.id] = h; }));
    return (g.columnas || []).map(c => {
        const valores = {};
        (g.alumnos || []).forEach(a => {
            const k = `${a.id}__${c.id}`;
            const v = String(g.celdas?.[k] ?? '').trim();
            const enHoja = String(visibles[c.id]?.celdas?.[k] ?? '').trim();
            if (v && v !== enHoja) valores[a.id] = v;
        });
        return { header: c.header || 'Columna', valores };
    }).filter(c => Object.keys(c.valores).length);
};
