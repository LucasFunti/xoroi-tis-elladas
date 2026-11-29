import { getCollection, type CollectionEntry } from 'astro:content';

export type Region = CollectionEntry<'regiones'>;

/** Todas las regiones, en el orden editorial (`orden`). */
export async function regionesOrdenadas(): Promise<Region[]> {
  const todas = await getCollection('regiones');
  return todas.sort((a, b) => a.data.orden - b.data.orden);
}

/** «Creta — Κρήτη»: el nombre accesible de una región. */
export function nombreAccesible(r: Region): string {
  return `${r.data.nombre.es} — ${r.data.nombre.el}`;
}
