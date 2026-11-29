import { getCollection, type CollectionEntry } from 'astro:content';

export type Danza = CollectionEntry<'danzas'>;
export type Traje = CollectionEntry<'trajes'>;

/**
 * El contenido con `verificado: false` se ve en desarrollo y en los previews
 * (con la etiqueta «En revisión»), pero no en producción.
 * `MOSTRAR_SIN_VERIFICAR=1|0` fuerza un comportamiento u otro.
 */
export function mostrarSinVerificar(env: Record<string, string | undefined> = process.env): boolean {
  if (env.MOSTRAR_SIN_VERIFICAR === '1') return true;
  if (env.MOSTRAR_SIN_VERIFICAR === '0') return false;
  return env.VERCEL_ENV !== 'production';
}

export function esVisible(item: { data: { verificado: boolean } }): boolean {
  return item.data.verificado || mostrarSinVerificar();
}

const porNombre = (a: Danza, b: Danza) => a.data.nombre.translit.localeCompare(b.data.nombre.translit, 'es');

/** Danzas que se publican en este build, ordenadas alfabéticamente por transliteración. */
export async function danzasVisibles(): Promise<Danza[]> {
  return (await getCollection('danzas')).filter(esVisible).sort(porNombre);
}

export async function danzasDeRegion(regionId: string): Promise<Danza[]> {
  return (await danzasVisibles()).filter((d) => d.data.regiones.some((r) => r.id === regionId));
}

/** Cuántas danzas visibles tiene cada región. */
export async function conteoPorRegion(): Promise<Map<string, number>> {
  const conteo = new Map<string, number>();
  for (const d of await danzasVisibles()) {
    for (const r of d.data.regiones) conteo.set(r.id, (conteo.get(r.id) ?? 0) + 1);
  }
  return conteo;
}

/** Trajes que se publican en este build, en orden estable por id. */
export async function trajesVisibles(): Promise<Traje[]> {
  return (await getCollection('trajes')).filter(esVisible).sort((a, b) => a.id.localeCompare(b.id, 'es'));
}

export async function trajesDeRegion(regionId: string): Promise<Traje[]> {
  return (await trajesVisibles()).filter((t) => t.data.region.id === regionId);
}
