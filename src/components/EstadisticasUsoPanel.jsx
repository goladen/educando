// Panel 📊 del admin: activos por día/semana/mes, nuevos, profes/alumnos con cuenta,
// origen de las visitas y página de entrada. Datos en stats/dia_*, sem_*, mes_* (utils/estadisticasUso.js).
import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { periodos, CLAVE_NO_CONTAR } from '../utils/estadisticasUso';

const COLOR = '#00897b';
const NOMBRES_ORIGEN = {
    directo: 'Directo (escriben la web, favoritos o apps)', google: 'Google', instagram: 'Instagram', correo: 'Correo',
    classroom: 'Google Classroom', qr_clase: 'QR / código de clase en vivo', reto_enlace: 'Enlace de reto', codigo_ficha: 'Código de ficha',
    otros_buscadores: 'Otros buscadores', youtube: 'YouTube', facebook: 'Facebook', x_twitter: 'X / Twitter', tiktok: 'TikTok',
    whatsapp: 'WhatsApp', telegram: 'Telegram', linkedin: 'LinkedIn', aeducar: 'Aeducar', ia_chat: 'Chats de IA (ChatGPT…)',
};
const nombreOrigen = (k) => NOMBRES_ORIGEN[k] || (k.startsWith('web_') ? 'Web: ' + k.slice(4).replace(/_/g, '.') : k);
const fmt = (n) => (n || 0).toLocaleString('es-ES');

function sumarMapas(docs, campo) {
    const t = {};
    for (const d of docs) for (const [k, v] of Object.entries(d[campo] || {})) t[k] = (t[k] || 0) + (v || 0);
    return Object.entries(t).sort((a, b) => b[1] - a[1]);
}

function Barras({ filas, total }) {
    const max = Math.max(1, ...filas.map(f => f[1]));
    if (!filas.length) return <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>Aún no hay datos en este periodo.</p>;
    return (
        <div style={{ display: 'grid', gap: 6 }}>
            {filas.map(([k, v, nombre]) => (
                <div key={k} title={`${nombre || k}: ${fmt(v)}${total ? ` (${Math.round(v / total * 100)} %)` : ''}`}
                    style={{ display: 'grid', gridTemplateColumns: 'minmax(110px, 38%) 1fr auto', gap: 8, alignItems: 'center', fontSize: '0.82rem' }}>
                    <span style={{ color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nombre || k}</span>
                    <div style={{ height: 14, background: '#eef2f6', borderRadius: 4 }}>
                        <div style={{ width: `${Math.max(2, v / max * 100)}%`, height: '100%', background: COLOR, borderRadius: 4 }} />
                    </div>
                    <span style={{ color: '#0f172a', fontWeight: 700, minWidth: 60, textAlign: 'right' }}>
                        {fmt(v)}{total ? <span style={{ color: '#64748b', fontWeight: 500 }}> · {Math.round(v / total * 100)} %</span> : null}
                    </span>
                </div>
            ))}
        </div>
    );
}

export default function EstadisticasUsoPanel({ onClose }) {
    const [docs, setDocs] = useState(null);
    const [error, setError] = useState('');
    const [rango, setRango] = useState(30); // días para origen/entrada (0 = todo)
    const [noContar, setNoContar] = useState(() => { try { return !!localStorage.getItem(CLAVE_NO_CONTAR); } catch { return false; } });

    useEffect(() => {
        getDocs(collection(db, 'stats'))
            .then(s => setDocs(s.docs.map(d => ({ id: d.id, ...d.data() }))))
            .catch(e => setError('No se pudieron leer las estadísticas: ' + e.message));
    }, []);

    const datos = useMemo(() => {
        if (!docs) return null;
        const por = (pre) => docs.filter(d => d.id.startsWith(pre)).sort((a, b) => a.id.localeCompare(b.id));
        const dias = por('dia_'), semanas = por('sem_'), meses = por('mes_');
        const per = periodos();
        const buscar = (lista, id) => lista.find(d => d.id === id) || {};
        // Últimos 30 días, con huecos a 0
        const ult = [];
        for (let i = 29; i >= 0; i--) {
            const f = new Date(); f.setDate(f.getDate() - i);
            const id = periodos(f).d; ult.push({ id, f, ...buscar(dias, id) });
        }
        const desde = rango ? periodos(new Date(Date.now() - (rango - 1) * 86400000)).d : '';
        const enRango = dias.filter(d => d.id >= desde);
        return {
            total: buscar(docs, 'visitantes').count || 0,
            hoy: buscar(dias, per.d), semana: buscar(semanas, per.s), mes: buscar(meses, per.m),
            ult, semanas: semanas.slice(-12).reverse(), meses: meses.slice(-12).reverse(),
            origen: sumarMapas(enRango, 'origen'), entrada: sumarMapas(enRango, 'entrada').slice(0, 20),
            visitasRango: enRango.reduce((s, d) => s + (d.visitas || 0), 0), primerDia: dias[0]?.id.slice(4),
        };
    }, [docs, rango]);

    const cambiarNoContar = (v) => {
        try { if (v) localStorage.setItem(CLAVE_NO_CONTAR, '1'); else localStorage.removeItem(CLAVE_NO_CONTAR); } catch { /* */ }
        setNoContar(v);
    };

    const tarjeta = (titulo, valor, sub) => (
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '10px 14px', minWidth: 130, flex: '1 1 130px' }}>
            <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 700 }}>{titulo}</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', lineHeight: 1.2 }}>{fmt(valor)}</div>
            {sub && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{sub}</div>}
        </div>
    );
    const caja = { background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, padding: '12px 14px', marginBottom: 12 };
    const h4 = { margin: '0 0 10px', fontSize: '0.92rem', color: '#0f172a' };
    const chip = (activo) => ({ border: `1.5px solid ${COLOR}`, background: activo ? COLOR : 'white', color: activo ? 'white' : COLOR, borderRadius: 999, padding: '3px 10px', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer' });
    const th = { textAlign: 'right', padding: '4px 8px', color: '#64748b', fontWeight: 700, fontSize: '0.74rem', borderBottom: '1px solid #e2e8f0' };
    const td = { textAlign: 'right', padding: '4px 8px', fontSize: '0.8rem', borderBottom: '1px solid #f1f5f9' };
    const tabla = (filas, etiqueta) => (
        <div style={{ overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead><tr>
                    <th style={{ ...th, textAlign: 'left' }}>{etiqueta}</th><th style={th}>Dispositivos</th><th style={th}>Nuevos</th>
                    <th style={th} title="Dispositivos que ya habían entrado antes">Vuelven</th><th style={th}>Visitas</th><th style={th}>Profes</th><th style={th}>Alumnos</th>
                </tr></thead>
                <tbody>{filas.map(d => (
                    <tr key={d.id}>
                        <td style={{ ...td, textAlign: 'left', fontWeight: 700 }}>{d.id.slice(4)}</td>
                        <td style={td}>{fmt(d.dispositivos)}</td><td style={td}>{fmt(d.nuevos)}</td>
                        <td style={td}>{fmt(Math.max(0, (d.dispositivos || 0) - (d.nuevos || 0)))}</td>
                        <td style={td}>{fmt(d.visitas)}</td><td style={td}>{fmt(d.profes)}</td><td style={td}>{fmt(d.alumnos)}</td>
                    </tr>
                ))}</tbody>
            </table>
        </div>
    );

    const maxDia = datos ? Math.max(1, ...datos.ult.map(d => d.dispositivos || 0)) : 1;

    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 10050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div onClick={e => e.stopPropagation()} style={{ background: '#f8fafc', borderRadius: 18, width: '100%', maxWidth: 980, maxHeight: '92vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 70px rgba(0,0,0,0.35)' }}>
                <div style={{ background: 'linear-gradient(135deg,#00897b,#1565c0)', color: 'white', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <h3 style={{ margin: 0, flex: 1, fontSize: '1.1rem' }}>📊 Uso de Pikt</h3>
                    <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.22)', border: 'none', color: 'white', borderRadius: 9, padding: '6px 12px', cursor: 'pointer', fontWeight: 700 }}>✕</button>
                </div>
                <div style={{ overflowY: 'auto', padding: 16 }}>
                    {error && <p style={{ color: '#c0392b' }}>{error}</p>}
                    {!datos && !error && <p style={{ color: '#64748b' }}>Cargando…</p>}
                    {datos && <>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                            {tarjeta('Activos hoy', datos.hoy.dispositivos, `${fmt(datos.hoy.nuevos)} nuevos`)}
                            {tarjeta('Activos esta semana', datos.semana.dispositivos, `${fmt(datos.semana.profes)} profes · ${fmt(datos.semana.alumnos)} alumnos`)}
                            {tarjeta('Activos este mes', datos.mes.dispositivos, `${fmt(datos.mes.profes)} profes · ${fmt(datos.mes.alumnos)} alumnos`)}
                            {tarjeta('Dispositivos desde el inicio', datos.total, 'el contador de siempre')}
                        </div>
                        <p style={{ fontSize: '0.76rem', color: '#64748b', margin: '0 0 12px' }}>
                            «Activos» = dispositivos distintos que han abierto Pikt en ese periodo. «Profes» y «Alumnos» = cuentas con sesión iniciada.
                            {datos.primerDia ? ` Datos desde el ${datos.primerDia}.` : ' Los datos empiezan a contarse desde hoy.'}
                        </p>

                        <div style={caja}>
                            <h4 style={h4}>Dispositivos activos por día (últimos 30 días)</h4>
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 140, borderBottom: '1px solid #cbd5e1' }}>
                                {datos.ult.map(d => (
                                    <div key={d.id} title={`${d.f.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}: ${fmt(d.dispositivos)} activos · ${fmt(d.nuevos)} nuevos · ${fmt(d.profes)} profes`}
                                        style={{ flex: 1, height: '100%', display: 'flex', alignItems: 'flex-end', cursor: 'default' }}>
                                        <div style={{ width: '100%', height: `${(d.dispositivos || 0) / maxDia * 100}%`, minHeight: d.dispositivos ? 2 : 0, background: [0, 6].includes(d.f.getDay()) ? '#80cbc4' : COLOR, borderRadius: '4px 4px 0 0' }} />
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#64748b', marginTop: 4 }}>
                                <span>{datos.ult[0].f.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</span>
                                <span>Fin de semana en color claro · pasa el ratón para ver el día</span>
                                <span>hoy</span>
                            </div>
                        </div>

                        <div style={caja}>
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
                                <h4 style={{ ...h4, margin: 0, flex: 1 }}>¿De dónde llegan? ({fmt(datos.visitasRango)} visitas)</h4>
                                {[[7, '7 días'], [30, '30 días'], [90, '90 días'], [0, 'Todo']].map(([n, t]) => (
                                    <button key={n} onClick={() => setRango(n)} style={chip(rango === n)}>{t}</button>
                                ))}
                            </div>
                            <Barras filas={datos.origen.map(([k, v]) => [k, v, nombreOrigen(k)])} total={datos.visitasRango} />
                            <p style={{ fontSize: '0.74rem', color: '#64748b', margin: '10px 0 0' }}>
                                Para saber qué trae cada campaña, añade a los enlaces <code>?utm_source=</code> y un nombre: por ejemplo
                                {' '}<code>https://pikt.es/?utm_source=correo_centros</code> en los correos a institutos o
                                {' '}<code>?utm_source=instagram_bio</code> en el perfil de Instagram. Saldrá aquí con ese nombre.
                                Instagram y WhatsApp a menudo no dicen de dónde vienen y cuentan como «Directo».
                            </p>
                        </div>

                        <div style={caja}>
                            <h4 style={h4}>Página por la que entran</h4>
                            <Barras filas={datos.entrada.map(([k, v]) => [k, v, k === 'inicio' ? 'Inicio (pikt.es)' : '/' + k])} total={datos.visitasRango} />
                        </div>

                        <div style={caja}><h4 style={h4}>Por semanas</h4>{tabla(datos.semanas, 'Semana')}</div>
                        <div style={caja}><h4 style={h4}>Por meses</h4>{tabla(datos.meses, 'Mes')}</div>

                        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.8rem', color: '#334155', cursor: 'pointer' }}>
                            <input type="checkbox" checked={noContar} onChange={e => cambiarNoContar(e.target.checked)} />
                            No contar este dispositivo (para que tus pruebas no inflen los datos). Márcalo en cada navegador que uses.
                        </label>
                    </>}
                </div>
            </div>
        </div>
    );
}
