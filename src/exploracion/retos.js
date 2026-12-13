// Misión Sistema Solar — generador de retos por destino y fase.
// Cada partida cambia los parámetros (velocidad, tripulación, masas…) pero los datos del planeta son reales.
// Reto: { id, fase, ambito, titulo, tipo:'num'|'opc', enunciado, datos:[[etiqueta, valor]], distractores,
//         num → respuesta, unidad, tolRel, tolAbs, formula, formulas:[{t,ok}], pasos
//         opc → opciones:[{t,ok,por}] }
import { G_TIERRA, R_TIERRA, IRRADIANCIA_TIERRA, irradiancia } from './destinos';

export const AMBITOS = {
    'Matemáticas': { icono: '🧮', color: '#42a5f5' },
    'Física': { icono: '⚛️', color: '#ab47bc' },
    'Biología': { icono: '🧬', color: '#66bb6a' },
    'Tecnología': { icono: '🛠️', color: '#ffa726' },
    'Química': { icono: '🧪', color: '#26c6da' },
    'Ciencias': { icono: '🔭', color: '#ec407a' },
};

export const FASES = [
    { n: 1, nombre: 'Trayecto y supervivencia', icono: '🚀' },
    { n: 2, nombre: 'Asentamiento y laboratorio', icono: '🏗️' },
    { n: 3, nombre: 'Ficha de campo', icono: '📋' },
];

const C_LUZ = 299792; // km/s

export const fmt = (n, dec = 2) => {
    if (n == null || !isFinite(n)) return '—';
    return Number(n).toLocaleString('es-ES', { maximumFractionDigits: dec, minimumFractionDigits: 0 });
};
const elegir = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const barajar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Convierte lo que escribe el alumno en número ("1.361", "0,27", "56 días"). */
export function leerNumero(txt, esperado) {
    let s = String(txt ?? '').trim().replace(/\s+/g, '').replace(/[^\d.,\-]/g, '');
    if (!s || s === '-' ) return NaN;
    if (s.includes('.') && s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s) && Math.abs(esperado) >= 1000) s = s.replace(/\./g, '');
    return parseFloat(s);
}
export function comprobarNumero(reto, txt) {
    const x = leerNumero(txt, reto.respuesta);
    if (!isFinite(x)) return null;
    const margen = Math.max(Math.abs(reto.respuesta) * (reto.tolRel ?? 0.03), reto.tolAbs ?? 0);
    return Math.abs(x - reto.respuesta) <= margen;
}

const F_TIEMPO = [{ t: 't = d / v', ok: true }, { t: 't = d · v', ok: false }, { t: 't = v / d', ok: false }, { t: 't = d − v', ok: false }];
const F_PESO = [{ t: 'P = m · g', ok: true }, { t: 'P = m / g', ok: false }, { t: 'P = g / m', ok: false }, { t: 'P = m + g', ok: false }];
const F_LUZ = [{ t: 'I = 1361 / d²', ok: true }, { t: 'I = 1361 · d²', ok: false }, { t: 'I = 1361 / d', ok: false }, { t: 'I = 1361 − d', ok: false }];

// ─── FASE 1 ──────────────────────────────────────────────────────────────────
function retoViaje(d, nivel, ctx) {
    const avz = nivel === 'avanzado';
    let v, vTxt, respuesta, unidad, pasos, th;
    if (d.unidadViaje === 'h') {
        v = elegir([4000, 5000, 5500, 6000]);
        vTxt = `${fmt(v)} km/h`;
        th = d.distKm / v; respuesta = th; unidad = 'horas';
        pasos = `t = d / v = ${fmt(d.distKm)} km ÷ ${fmt(v)} km/h = ${fmt(th, 1)} h (unos ${fmt(th / 24, 1)} días).`;
    } else if (avz) {
        const vs = d.unidadViaje === 'a' ? elegir([15, 18, 20, 25]) : elegir([12, 15, 16, 20]);
        v = vs * 3600; vTxt = `${vs} km/s`;
        th = d.distKm / v;
        if (d.unidadViaje === 'a') { respuesta = th / 24 / 365.25; unidad = 'años'; }
        else { respuesta = th / 24; unidad = 'días'; }
        pasos = `Primero pasa la velocidad a km/h: ${vs} km/s · 3.600 s/h = ${fmt(v)} km/h. `
            + `t = ${fmt(d.distKm)} ÷ ${fmt(v)} = ${fmt(th, 0)} h = ${fmt(th / 24, 1)} días`
            + (unidad === 'años' ? ` = ${fmt(respuesta, 2)} años (÷ 365,25).` : '.');
    } else {
        v = d.unidadViaje === 'a' ? elegir([50000, 58000, 72000, 90000]) : elegir([40000, 50000, 58000, 70000, 80000]);
        vTxt = `${fmt(v)} km/h`;
        th = d.distKm / v;
        if (d.unidadViaje === 'a') { respuesta = th / 24 / 365.25; unidad = 'años'; }
        else { respuesta = th / 24; unidad = 'días'; }
        pasos = `t = ${fmt(d.distKm)} km ÷ ${fmt(v)} km/h = ${fmt(th, 0)} h. `
            + `${fmt(th, 0)} h ÷ 24 = ${fmt(th / 24, 1)} días`
            + (unidad === 'años' ? `; ÷ 365,25 = ${fmt(respuesta, 2)} años.` : '.');
    }
    ctx.dias = th / 24;
    return {
        id: 'viaje', fase: 1, ambito: 'Matemáticas', titulo: 'Tiempo de viaje', tipo: 'num',
        enunciado: d.id === 'Luna'
            ? `Despegas de la Tierra rumbo a la Luna a una velocidad media de ${vTxt}. ¿Cuántas horas dura el viaje?`
            : `La nave viaja en línea recta entre la órbita de la Tierra y la de ${d.corto} a una velocidad constante de ${vTxt}. ¿Cuánto dura el viaje, en ${unidad}?`,
        datos: [['Distancia', `${fmt(d.distKm)} km`], ['Velocidad', vTxt]],
        distractores: [['Gravedad', `${fmt(d.gravedad)} m/s²`], ['Radio', `${fmt(d.radioKm)} km`]],
        respuesta, unidad, tolRel: 0.03, tolAbs: unidad === 'años' ? 0.05 : 0.5,
        formula: unidad === 'horas' ? 't = d / v' : unidad === 'días' ? 't = d / v → horas ÷ 24 = días' : 't = d / v → horas ÷ 24 ÷ 365,25 = años',
        formulas: F_TIEMPO, pasos,
        nota: d.unidadViaje === 'h' ? 'Las misiones Apolo tardaban unos 3 días en llegar a la Luna.' : 'Las naves reales no viajan en línea recta: siguen órbitas de transferencia más largas que ahorran combustible.',
    };
}

function retoSuministros(d, nivel, ctx) {
    const avz = nivel === 'avanzado';
    const dias = Math.max(1, Math.ceil(ctx.dias || 1));
    const trip = elegir([3, 4, 5, 6]);
    if (dias <= 400) {
        if (avz) {
            const kcal = elegir([2500, 2800, 3000]), kcalKg = 4000;
            const r = dias * trip * kcal / kcalKg;
            return {
                id: 'suministros', fase: 1, ambito: 'Biología', titulo: 'Comida para el trayecto', tipo: 'num',
                enunciado: `El viaje dura ${dias} días y vais ${trip} tripulantes. Cada persona necesita ${fmt(kcal)} kcal al día y 1 kg de comida liofilizada aporta ${fmt(kcalKg)} kcal. ¿Cuántos kg de comida hay que cargar?`,
                datos: [['Días', dias], ['Tripulantes', trip], ['Energía diaria', `${fmt(kcal)} kcal/persona`], ['Comida', `${fmt(kcalKg)} kcal/kg`]],
                distractores: [['Agua', '3 L/persona y día']],
                respuesta: r, unidad: 'kg', tolRel: 0.03, tolAbs: 1,
                formula: 'kcal totales = días · tripulantes · kcal diarias → kg = kcal totales ÷ kcal por kg',
                pasos: `${dias} · ${trip} · ${fmt(kcal)} = ${fmt(dias * trip * kcal)} kcal. ${fmt(dias * trip * kcal)} ÷ ${fmt(kcalKg)} = ${fmt(r, 1)} kg.`,
                nota: 'La comida liofilizada (deshidratada en frío) pesa muy poco: se le añade agua reciclada al comerla.',
            };
        }
        const kg = 1.8, r = dias * trip * kg;
        return {
            id: 'suministros', fase: 1, ambito: 'Biología', titulo: 'Raciones para el trayecto', tipo: 'num',
            enunciado: `El viaje dura ${dias} días y vais ${trip} tripulantes. Cada persona consume ${fmt(kg)} kg de comida al día. ¿Cuántos kg de comida hay que cargar?`,
            datos: [['Días', dias], ['Tripulantes', trip], ['Comida', `${fmt(kg)} kg/persona y día`]],
            distractores: [['Velocidad', '58.000 km/h']],
            respuesta: r, unidad: 'kg', tolRel: 0.02, tolAbs: 1,
            formula: 'masa = días · tripulantes · kg por persona y día',
            pasos: `${dias} · ${trip} · ${fmt(kg)} = ${fmt(r, 1)} kg.`,
            nota: 'En la Estación Espacial Internacional cada astronauta consume unos 1,8 kg de comida al día (con envases).',
        };
    }
    const litros = 3, rec = avz ? 0.98 : 0.95;
    const r = dias * trip * litros * (1 - rec);
    const total = dias * trip * litros;
    return {
        id: 'suministros', fase: 1, ambito: 'Tecnología', titulo: 'Agua y reciclaje', tipo: 'num',
        enunciado: `El viaje dura ${fmt(dias)} días: llevar toda el agua sería imposible. Vais ${trip} tripulantes, cada uno usa ${litros} L al día y la nave recicla el ${fmt(rec * 100)} % del agua (orina, sudor, vapor). ¿Cuántos litros de agua NUEVA hay que cargar?`,
        datos: [['Días', fmt(dias)], ['Tripulantes', trip], ['Consumo', `${litros} L/persona y día`], ['Reciclaje', `${fmt(rec * 100)} %`]],
        distractores: [['Gravedad', `${fmt(d.gravedad)} m/s²`]],
        respuesta: r, unidad: 'litros', tolRel: 0.03, tolAbs: 1,
        formula: 'agua total = días · tripulantes · litros; agua nueva = agua total · (1 − % reciclado)',
        pasos: `Agua total: ${fmt(dias)} · ${trip} · ${litros} = ${fmt(total)} L. Se pierde el ${fmt((1 - rec) * 100)} %: ${fmt(total)} · ${fmt(1 - rec, 2)} = ${fmt(r, 0)} L.`,
        nota: `Sin reciclar serían ${fmt(total)} L (¡${fmt(total / 1000, 1)} toneladas!). La ISS recicla alrededor del 98 % de su agua.`,
    };
}

function retoComunicacion(d, nivel) {
    const avz = nivel === 'avanzado';
    const s = d.distKm / C_LUZ * (avz ? 2 : 1);
    const enSeg = d.id === 'Luna';
    const r = enSeg ? s : s / 60;
    const unidad = enSeg ? 'segundos' : 'minutos';
    return {
        id: 'comunicacion', fase: 1, ambito: 'Física', titulo: 'Mensajes con la Tierra', tipo: 'num',
        enunciado: avz
            ? `Desde ${d.corto} preguntas algo a la Tierra y esperas la respuesta. Las ondas de radio viajan a la velocidad de la luz. ¿Cuántos ${unidad} pasan, como mínimo, desde que envías la pregunta hasta que llega la respuesta (ida y vuelta)?`
            : `Las ondas de radio viajan a la velocidad de la luz. ¿Cuántos ${unidad} tarda un mensaje en llegar de ${d.corto} a la Tierra?`,
        datos: [['Distancia', `${fmt(d.distKm)} km`], ['Velocidad de la luz', '299.792 km/s']],
        distractores: [['Velocidad de la nave', '58.000 km/h']],
        respuesta: r, unidad, tolRel: 0.03, tolAbs: enSeg ? 0.05 : 0.2,
        formula: enSeg ? 't = d / c' : 't = d / c (en segundos) → ÷ 60 = minutos',
        formulas: F_TIEMPO,
        pasos: `t = ${fmt(d.distKm)} ÷ 299.792 = ${fmt(d.distKm / C_LUZ, 2)} s${avz ? ` · 2 (ida y vuelta) = ${fmt(s, 2)} s` : ''}${enSeg ? '.' : ` ÷ 60 = ${fmt(r, 2)} min.`}`,
        nota: enSeg ? 'Con la Luna se puede hablar casi en directo.' : 'Por este retraso, los rovers y sondas lejanos deben tomar decisiones solos: no se pueden manejar «en directo».',
    };
}

function retoDecision(d, clave, fase, titulo, ambitoDef) {
    const b = d[clave];
    return {
        id: clave, fase, ambito: b.ambito || ambitoDef, titulo, tipo: 'opc',
        enunciado: b.pregunta, opciones: barajar(b.opciones), datos: [],
    };
}

// ─── FASE 2 ──────────────────────────────────────────────────────────────────
function retoLuz(d, nivel, ctx) {
    const I = irradiancia(d);
    ctx.irradiancia = I;
    if (d.id === 'Luna') {
        const P = elegir([10, 15, 20, 25]), ef = 0.2;
        const A = P * 1000 / (IRRADIANCIA_TIERRA * ef);
        ctx.areaPaneles = A; ctx.potencia = P;
        return {
            id: 'luz', fase: 2, ambito: 'Física', titulo: 'Superficie de paneles', tipo: 'num',
            enunciado: `La base necesita ${P} kW. A la Luna llegan ${fmt(IRRADIANCIA_TIERRA)} W/m² de luz solar (no hay atmósfera que la filtre) y los paneles aprovechan el ${ef * 100} %. ¿Cuántos m² de paneles hacen falta?`,
            datos: [['Potencia', `${P} kW = ${fmt(P * 1000)} W`], ['Luz solar', `${fmt(IRRADIANCIA_TIERRA)} W/m²`], ['Rendimiento', `${ef * 100} %`]],
            distractores: [['Gravedad', `${fmt(d.gravedad)} m/s²`]],
            respuesta: A, unidad: 'm²', tolRel: 0.03, tolAbs: 0.5,
            formula: 'cada m² da 1361 · 0,2 W → área = potencia ÷ (1361 · 0,2)',
            pasos: `Cada m² produce ${fmt(IRRADIANCIA_TIERRA)} · 0,2 = ${fmt(IRRADIANCIA_TIERRA * ef, 1)} W. ${fmt(P * 1000)} ÷ ${fmt(IRRADIANCIA_TIERRA * ef, 1)} = ${fmt(A, 1)} m².`,
        };
    }
    ctx.potencia = 20; ctx.areaPaneles = 20000 / (I * 0.2);
    return {
        id: 'luz', fase: 2, ambito: 'Física', titulo: 'Luz solar disponible', tipo: 'num',
        enunciado: `La luz del Sol se reparte en una esfera cada vez mayor: su intensidad disminuye con el cuadrado de la distancia. A 1 UA (la Tierra) llegan 1.361 W/m². ${d.corto} está a ${fmt(d.ua, 3)} UA del Sol. ¿Cuántos W/m² llegan allí?`,
        datos: [['Luz a 1 UA', '1.361 W/m²'], ['Distancia al Sol', `${fmt(d.ua, 3)} UA`]],
        distractores: [['Temperatura', d.temp]],
        respuesta: I, unidad: 'W/m²', tolRel: 0.03, tolAbs: I < 10 ? 0.1 : 0.5,
        formula: 'I = 1361 / d²  (ley de la inversa del cuadrado)',
        formulas: F_LUZ,
        pasos: `d² = ${fmt(d.ua, 3)}² = ${fmt(d.ua * d.ua, 3)}. I = 1.361 ÷ ${fmt(d.ua * d.ua, 3)} = ${fmt(I, 1)} W/m² (el ${fmt(I / IRRADIANCIA_TIERRA * 100, 1)} % de lo que llega a la Tierra).`,
    };
}

function retoEnergia(d, ctx) {
    const r = retoDecision(d, 'energia', 2, 'Fuente de energía', 'Tecnología');
    if (ctx.areaPaneles && d.id !== 'Luna') {
        r.datos = [['Luz solar', `${fmt(ctx.irradiancia, 1)} W/m²`], [`Paneles para ${ctx.potencia} kW`, `${fmt(ctx.areaPaneles, 0)} m²`]];
        r.enunciado = `Con tu cálculo, para obtener ${ctx.potencia} kW con paneles del 20 % harían falta ${fmt(ctx.areaPaneles, 0)} m² (en la Tierra, ${fmt(20000 / (IRRADIANCIA_TIERRA * 0.2), 0)} m²). ${r.enunciado}`;
    }
    return r;
}

function retoGravedad(d, nivel) {
    const avz = nivel === 'avanzado';
    const sitio = d.luna && d.gravedad > G_TIERRA ? `las nubes de ${d.corto}` : d.corto;
    if (d.gravedad > G_TIERRA) {
        const m = elegir([250, 300, 400, 500]);
        if (avz) {
            const P = m * d.gravedad;
            return {
                id: 'gravedad', fase: 2, ambito: 'Física', titulo: 'Gravedad alta', tipo: 'num',
                enunciado: `Una sonda de ${m} kg bajará a ${sitio} para tomar muestras. ¿Cuánto pesará allí, en newtons? (en la Tierra pesaría ${fmt(m * G_TIERRA, 0)} N)`,
                datos: [['Masa', `${m} kg`], ['Gravedad', `${fmt(d.gravedad)} m/s²`]],
                distractores: [['Radio', `${fmt(d.radioKm)} km`]],
                respuesta: P, unidad: 'N', tolRel: 0.02, tolAbs: 5,
                formula: 'P = m · g', formulas: F_PESO,
                pasos: `P = ${m} · ${fmt(d.gravedad)} = ${fmt(P, 0)} N, ${fmt(d.gravedad / G_TIERRA, 2)} veces más que en la Tierra.`,
                nota: 'Más peso exige estructuras más fuertes, motores más potentes y más combustible para volver a subir.',
            };
        }
        const k = d.gravedad / G_TIERRA;
        return {
            id: 'gravedad', fase: 2, ambito: 'Física', titulo: 'Gravedad alta', tipo: 'num',
            enunciado: `Una sonda de ${m} kg bajará a ${sitio}. ¿Cuántas veces pesará más que en la Tierra?`,
            datos: [['Gravedad allí', `${fmt(d.gravedad)} m/s²`], ['Gravedad en la Tierra', '9,81 m/s²']],
            distractores: [['Masa', `${m} kg`]],
            respuesta: k, unidad: 'veces', tolRel: 0.03, tolAbs: 0.02,
            formula: 'veces = g del planeta ÷ g de la Tierra (la masa no cambia)',
            pasos: `${fmt(d.gravedad)} ÷ 9,81 = ${fmt(k, 2)} veces. La masa sigue siendo ${m} kg: lo que cambia es el peso.`,
            nota: 'Más peso exige estructuras más fuertes, motores más potentes y más combustible para volver a subir.',
        };
    }
    if (avz && d.gravedad < 5) {
        const mT = elegir([30, 40, 50, 60]);
        const r = mT * G_TIERRA / d.gravedad;
        return {
            id: 'gravedad', fase: 2, ambito: 'Física', titulo: 'Fuerza en baja gravedad', tipo: 'num',
            enunciado: `En la Tierra puedes levantar como máximo una caja de ${mT} kg. Con la misma fuerza, ¿qué masa podrías levantar en ${d.corto}?`,
            datos: [['Masa en la Tierra', `${mT} kg`], ['g Tierra', '9,81 m/s²'], [`g en ${d.corto}`, `${fmt(d.gravedad)} m/s²`]],
            distractores: [['Radio', `${fmt(d.radioKm)} km`]],
            respuesta: r, unidad: 'kg', tolRel: 0.03, tolAbs: 0.5,
            formula: 'fuerza = m · g en la Tierra → m = fuerza ÷ g del planeta',
            formulas: F_PESO,
            pasos: `Fuerza = ${mT} · 9,81 = ${fmt(mT * G_TIERRA, 1)} N. m = ${fmt(mT * G_TIERRA, 1)} ÷ ${fmt(d.gravedad)} = ${fmt(r, 1)} kg.`,
            nota: 'Ojo: aunque pese menos, la caja tiene la misma masa (inercia): cuesta lo mismo empujarla para ponerla en marcha.',
        };
    }
    const m = elegir([100, 110, 120, 130]);
    const P = m * d.gravedad;
    return {
        id: 'gravedad', fase: 2, ambito: 'Física', titulo: 'Peso del explorador', tipo: 'num',
        enunciado: `Un explorador con su traje tiene una masa de ${m} kg. ¿Cuánto pesa en ${d.corto}, en newtons?`,
        datos: [['Masa', `${m} kg`], ['Gravedad', `${fmt(d.gravedad)} m/s²`]],
        distractores: [['Temperatura', d.temp]],
        respuesta: P, unidad: 'N', tolRel: 0.02, tolAbs: 2,
        formula: 'P = m · g', formulas: F_PESO,
        pasos: `P = ${m} · ${fmt(d.gravedad)} = ${fmt(P, 0)} N (en la Tierra: ${fmt(m * G_TIERRA, 0)} N).`,
    };
}

// ─── FASE 3 ──────────────────────────────────────────────────────────────────
function retoDia(d) {
    const H = d.diaSolarH;
    if (H < 24) {
        const r = 24 / H;
        return {
            id: 'dia', fase: 3, ambito: 'Matemáticas', titulo: 'Duración del día', tipo: 'num',
            enunciado: `Un día en ${d.corto} dura solo ${fmt(H, 2)} horas. ¿Cuántos días de ${d.corto} caben en un día terrestre (24 h)?`,
            datos: [['Día en ' + d.corto, `${fmt(H, 2)} h`], ['Día terrestre', '24 h']],
            respuesta: r, unidad: 'días', tolRel: 0.03, tolAbs: 0.05,
            formula: 'nº de días = 24 ÷ horas del día del planeta',
            pasos: `24 ÷ ${fmt(H, 2)} = ${fmt(r, 2)} días. ¡Gira muy deprisa para ser tan grande!`,
        };
    }
    const r = H / 24;
    return {
        id: 'dia', fase: 3, ambito: 'Matemáticas', titulo: 'Duración del día', tipo: 'num',
        enunciado: `Un día solar en ${d.corto} (de un amanecer al siguiente) dura ${fmt(H, 1)} horas. ¿A cuántos días terrestres equivale?`,
        datos: [['Día solar', `${fmt(H, 1)} h`], ['Día terrestre', '24 h']],
        respuesta: r, unidad: 'días', tolRel: 0.03, tolAbs: 0.05,
        formula: 'días terrestres = horas ÷ 24',
        pasos: `${fmt(H, 1)} ÷ 24 = ${fmt(r, 2)} días terrestres.${H > 300 ? ` Las placas solares pasarían unos ${fmt(r / 2, 1)} días seguidos a oscuras.` : ''}`,
    };
}

function retoAnio(d) {
    if (d.id === 'Luna') {
        const r = 365.25 / d.anioDias;
        return {
            id: 'anio', fase: 3, ambito: 'Matemáticas', titulo: 'Vueltas a la Tierra', tipo: 'num',
            enunciado: 'La Luna tarda 27,3 días en dar una vuelta a la Tierra. ¿Cuántas vueltas da en un año (365,25 días)?',
            datos: [['Vuelta', '27,3 días'], ['Año', '365,25 días']],
            respuesta: r, unidad: 'vueltas', tolRel: 0.02, tolAbs: 0.05,
            formula: 'vueltas = 365,25 ÷ 27,3',
            pasos: `365,25 ÷ 27,3 = ${fmt(r, 2)} vueltas.`,
        };
    }
    if (d.anioDias < 365) {
        const r = 365.25 / d.anioDias;
        return {
            id: 'anio', fase: 3, ambito: 'Matemáticas', titulo: 'Duración del año', tipo: 'num',
            enunciado: `${d.corto} tarda ${fmt(d.anioDias, 1)} días en dar la vuelta al Sol. Mientras en la Tierra pasa un año (365,25 días), ¿cuántos años pasan en ${d.corto}?`,
            datos: [['Año de ' + d.corto, `${fmt(d.anioDias, 1)} días`], ['Año terrestre', '365,25 días']],
            respuesta: r, unidad: 'años', tolRel: 0.02, tolAbs: 0.05,
            formula: 'años = 365,25 ÷ días del año del planeta',
            pasos: `365,25 ÷ ${fmt(d.anioDias, 1)} = ${fmt(r, 2)} años de ${d.corto}.`,
        };
    }
    const r = d.anioDias / 365.25;
    return {
        id: 'anio', fase: 3, ambito: 'Matemáticas', titulo: 'Duración del año', tipo: 'num',
        enunciado: `${d.corto} tarda ${fmt(d.anioDias)} días terrestres en dar la vuelta al Sol. ¿Cuántos años terrestres son?`,
        datos: [['Año de ' + d.corto, `${fmt(d.anioDias)} días`], ['Año terrestre', '365,25 días']],
        respuesta: r, unidad: 'años', tolRel: 0.02, tolAbs: 0.05,
        formula: 'años terrestres = días ÷ 365,25',
        pasos: `${fmt(d.anioDias)} ÷ 365,25 = ${fmt(r, 2)} años.${r > 12 ? ` Si tienes 13 años, allí aún no habrías cumplido ${r > 13 ? 'ni uno' : 'uno'}.` : ''}`,
    };
}

function retoTamano(d, nivel) {
    const k = d.radioKm / R_TIERRA;
    if (nivel === 'avanzado') {
        const v = k ** 3;
        if (v < 1) {
            const inv = 1 / v;
            return {
                id: 'tamano', fase: 3, ambito: 'Matemáticas', titulo: 'Volumen comparado', tipo: 'num',
                enunciado: `El radio de ${d.corto} es ${fmt(d.radioKm, 1)} km y el de la Tierra 6.371 km. ¿Cuántos cuerpos como ${d.corto} cabrían en el volumen de la Tierra?`,
                datos: [['Radio de ' + d.corto, `${fmt(d.radioKm, 1)} km`], ['Radio Tierra', '6.371 km']],
                distractores: [['Gravedad', `${fmt(d.gravedad)} m/s²`]],
                respuesta: inv, unidad: 'veces', tolRel: 0.04, tolAbs: 0.05,
                formula: 'V = 4/3 · π · r³ → V_Tierra ÷ V = (r_Tierra ÷ r)³',
                pasos: `r_T ÷ r = 6.371 ÷ ${fmt(d.radioKm, 1)} = ${fmt(1 / k, 3)}. Al cubo: ${fmt(1 / k, 3)}³ = ${fmt(inv, 1)} veces.`,
            };
        }
        return {
            id: 'tamano', fase: 3, ambito: 'Matemáticas', titulo: 'Volumen comparado', tipo: 'num',
            enunciado: `El radio de ${d.corto} es ${fmt(d.radioKm, 1)} km y el de la Tierra 6.371 km. ¿Cuántas veces el volumen de la Tierra tiene ${d.corto}?`,
            datos: [['Radio de ' + d.corto, `${fmt(d.radioKm, 1)} km`], ['Radio Tierra', '6.371 km']],
            distractores: [['Gravedad', `${fmt(d.gravedad)} m/s²`]],
            respuesta: v, unidad: 'veces', tolRel: 0.04, tolAbs: v < 1 ? 0.005 : 0.05,
            formula: 'V = 4/3 · π · r³ → V ÷ V_Tierra = (r ÷ r_Tierra)³',
            pasos: `r ÷ r_T = ${fmt(k, 3)}. Al cubo: ${fmt(k, 3)}³ = ${fmt(v, v < 1 ? 3 : 1)} veces.`,
        };
    }
    return {
        id: 'tamano', fase: 3, ambito: 'Matemáticas', titulo: 'Tamaño comparado', tipo: 'num',
        enunciado: `El radio de ${d.corto} es ${fmt(d.radioKm, 1)} km y el de la Tierra 6.371 km. ¿Cuántas veces el radio terrestre mide? (si es más pequeño, saldrá menor que 1)`,
        datos: [['Radio de ' + d.corto, `${fmt(d.radioKm, 1)} km`], ['Radio Tierra', '6.371 km']],
        respuesta: k, unidad: 'veces', tolRel: 0.03, tolAbs: 0.01,
        formula: 'veces = radio del planeta ÷ radio de la Tierra',
        pasos: `${fmt(d.radioKm, 1)} ÷ 6.371 = ${fmt(k, 2)} veces.`,
    };
}

const TIPOS = [
    { id: 'rocoso', t: 'Planeta rocoso (terrestre)', por: 'Pequeño, denso y con superficie sólida de roca y metal.' },
    { id: 'gaseoso', t: 'Gigante gaseoso', por: 'Enorme, sobre todo hidrógeno y helio, sin superficie sólida.' },
    { id: 'helado', t: 'Gigante helado', por: 'Grande, con mucha agua, amoníaco y metano en su interior; sin superficie sólida.' },
    { id: 'satelite', t: 'Satélite (luna)', por: 'Gira alrededor de un planeta, no directamente alrededor del Sol.' },
];
function retoTipo(d) {
    const pista = d.superficie ? `tiene superficie sólida y una gravedad de ${fmt(d.gravedad)} m/s²` : `no tiene superficie sólida y su atmósfera es: ${d.atmosfera.toLowerCase()}`;
    return {
        id: 'tipo', fase: 3, ambito: 'Ciencias', titulo: 'Clasificación', tipo: 'opc',
        enunciado: `Para la ficha de campo: ${d.corto} ${pista}; radio ${fmt(d.radioKm, 0)} km. ¿Qué tipo de cuerpo es?`,
        opciones: barajar(TIPOS.map(x => ({ t: x.t, ok: x.id === d.tipo, por: x.por }))),
        datos: [],
    };
}

/**
 * Lista de retos de un destino.
 * duracion: 'rapida' (7 retos) · 'completa' (13 retos).
 */
export function generarRetos(d, { nivel = 'guiado', duracion = 'rapida' } = {}) {
    const ctx = {};
    const viaje = retoViaje(d, nivel, ctx);
    if (duracion === 'completa') {
        return [
            viaje, retoSuministros(d, nivel, ctx), retoComunicacion(d, nivel),
            retoDecision(d, 'descenso', 1, d.superficie ? 'Aproximación y descenso' : 'Llegada', 'Tecnología'),
            retoLuz(d, nivel, ctx), retoEnergia(d, ctx), retoDecision(d, 'alimentos', 2, 'Alimentos en el destino', 'Biología'),
            retoGravedad(d, nivel), retoDecision(d, 'laboratorio', 2, 'Emplazamiento del laboratorio', 'Tecnología'),
            retoDia(d), retoAnio(d), retoTamano(d, nivel), retoTipo(d),
        ];
    }
    const alterno = Math.random() < 0.5;
    return [
        viaje,
        retoDecision(d, 'descenso', 1, d.superficie ? 'Aproximación y descenso' : 'Llegada', 'Tecnología'),
        retoLuz(d, nivel, ctx),
        alterno ? retoDecision(d, 'alimentos', 2, 'Alimentos en el destino', 'Biología') : retoGravedad(d, nivel),
        retoDecision(d, 'laboratorio', 2, 'Emplazamiento del laboratorio', 'Tecnología'),
        alterno ? retoDia(d) : retoAnio(d),
        retoTipo(d),
    ];
}

/** Texto de la respuesta correcta (para el informe y el repaso). */
export function textoCorrecta(reto) {
    if (reto.tipo === 'opc') return reto.opciones.find(o => o.ok)?.t || '';
    return `${fmt(reto.respuesta, 2)} ${reto.unidad}`;
}
