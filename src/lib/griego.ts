/**
 * Separa un texto en tramos en griego y tramos que no lo son, para poder
 * marcar el griego con lang="el" aunque venga mezclado con español.
 * Un tramo griego abarca palabras griegas seguidas, con los espacios,
 * apóstrofos y guiones que haya entre ellas.
 */
export type Tramo = { texto: string; griego: boolean };

const LETRA = '\\u0370-\\u03FF\\u1F00-\\u1FFF';
const TRAMO = new RegExp(`[${LETRA}](?:[${LETRA}\\u0300-\\u036f’'\\-]|[\\s,.;:·!?()«»"-]+(?=[${LETRA}]))*`, 'g');

export function tramos(texto: string): Tramo[] {
  const salida: Tramo[] = [];
  let ultimo = 0;
  for (const m of texto.matchAll(TRAMO)) {
    if (m.index > ultimo) salida.push({ texto: texto.slice(ultimo, m.index), griego: false });
    salida.push({ texto: m[0], griego: true });
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) salida.push({ texto: texto.slice(ultimo), griego: false });
  return salida;
}

export const tieneGriego = (texto: string) => new RegExp(`[${LETRA}]`).test(texto);
