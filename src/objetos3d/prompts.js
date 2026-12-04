// Prompts para la IA del alumno (la web no llama a ninguna IA): crear un objeto o mejorar uno que ya tiene.
import { COLORES, PIEZAS, SIEMPRE, ACCIONES, SONIDOS, SITIOS, MAX_PIEZAS, EJEMPLO } from './lenguaje';

const REFERENCIA = `LENGUAJE (una instrucción por línea; medidas en METROS; y = altura, el suelo es y = 0; el objeto centrado en x = 0, z = 0; +z = hacia delante):
objeto "Nombre" mesa|suelo
Piezas (las medidas van justo después del tipo):
${Object.entries(PIEZAS).map(([k, v]) => `  ${k} ${v.medidas.join(' ')}`).join('\n')}
Después de las medidas, en cualquier orden:
  color NOMBRE        (${Object.keys(COLORES).join(', ')}) o #rrggbb
  en X Y Z            posición del CENTRO de la pieza
  giro X Y Z          grados
  brillo              la pieza brilla (luces, pantallas, ojos)
  nombre "texto"      para animar esa parte por separado
  repetir N cada X Y Z girando G   copias: cada una se desplaza X Y Z y/o gira G grados alrededor del eje vertical del objeto
Animaciones continuas:  siempre ${SIEMPRE.join('|')} ["nombre de la parte"] [número] [eje x|y|z]
Al tocarlo (varias, separadas por « y »):  al tocar ${ACCIONES.join(' | ')}
  sonido "${SONIDOS.join('|')}"   ·   decir "texto corto"   ·   cambiar color NOMBRE
Comentarios: líneas que empiezan por #`;

const REGLAS = (sitio) => `REGLAS:
1. Responde SOLO con el código dentro de UN bloque de código (\`\`\`), sin explicaciones fuera: así se copia tal cual, con los # de los comentarios.
2. Como mucho ${MAX_PIEZAS} piezas en total (las de «repetir» cuentan).
3. Tamaño: ${sitio === 'suelo' ? 'cabe en 1,2 × 1,2 × 1,2 m' : 'cabe en un cubo de 40 cm (va encima de un pupitre)'}. La pieza más baja apoya en y = 0 (la posición es el centro: una caja de alto 0.1 apoyada va en y 0.05).
4. Que las piezas se toquen (nada flotando suelto) salvo que el objeto lo pida.
5. Usa nombres de colores de la lista. Añade al menos una animación «siempre» o «al tocar» para que sea interactivo.
6. Pon comentarios (#) para explicar las partes: el alumno aprende leyendo el código.`;

export function promptCrear({ descripcion, sitio = 'mesa', curso = '' }) {
    return `Eres un diseñador 3D que enseña programación a ${curso || 'alumnos de colegio'}. Diseña con el lenguaje de abajo este objeto para una clase virtual en 3D:

OBJETO: ${descripcion || '[describe aquí tu objeto]'}
DÓNDE VA: ${SITIOS[sitio]?.nombre || sitio}

${REFERENCIA}

EJEMPLO:
${EJEMPLO}

${REGLAS(sitio)}`;
}

export function promptMejorar({ codigo, cambio, sitio = 'mesa' }) {
    return `Tengo este objeto 3D escrito en un lenguaje sencillo. Cámbialo así: ${cambio || '[escribe qué quieres cambiar]'}

CÓDIGO ACTUAL:
${codigo}

${REFERENCIA}

${REGLAS(sitio)}
7. Mantén lo que no te pido cambiar y devuelve el código COMPLETO.`;
}

/** Saca el código de la respuesta de la IA (quita ```, textos antes y después). */
export function codigoDeRespuesta(texto) {
    let t = String(texto || '').trim();
    const bloque = t.match(/```[a-z]*\n?([\s\S]*?)```/i); if (bloque) t = bloque[1];
    const ls = t.split('\n'), clave = /^\s*(objeto|caja|esfera|cilindro|cono|piramide|pirámide|toro|capsula|cápsula|siempre|al tocar|#)/i;
    const a = ls.findIndex(l => clave.test(l));
    let b = ls.length - 1; while (b > a && !clave.test(ls[b])) b--;
    return a < 0 ? t : ls.slice(a, b + 1).join('\n');
}
