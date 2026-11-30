import type { Termino } from '../content.config.ts';
import { danzasVisibles, trajesVisibles } from './contenido.ts';
import { regionesOrdenadas } from './regiones.ts';
import { ESTILO } from './vocabulario.ts';

/** Dónde aparece un término: enlace y texto del enlace. */
export type Aparicion = { href: string; donde: string; tipo: string };

export type EntradaGlosario = {
  /** Clave para el ancla (#…) y para deduplicar. */
  clave: string;
  el: string;
  translit: string;
  /** Las traducciones distintas con que aparece, sin repetir. */
  es: string[];
  literal?: string;
  apariciones: Aparicion[];
};

export type TerminoUbicado = { termino: Termino; aparicion: Aparicion };

/**
 * Dos términos son el mismo si coinciden en griego, sin importar mayúsculas
 * ni el apóstrofo final de las formas pónticas (γιλέκ’ = γιλέκ).
 */
export function claveDe(el: string): string {
  return el.normalize('NFC').toLocaleLowerCase('el').replace(/[’']/g, '').replace(/\s+/g, ' ').trim();
}

/** Letra inicial sin acento, para agrupar (Ά → Α). */
export function letraDe(el: string): string {
  return el.normalize('NFD').replace(/[̀-ͯ]/g, '').charAt(0).toLocaleUpperCase('el');
}

/** Agrupa los términos por su griego y los ordena alfabéticamente. */
export function construirGlosario(terminos: TerminoUbicado[]): EntradaGlosario[] {
  const porClave = new Map<string, EntradaGlosario>();
  for (const { termino, aparicion } of terminos) {
    const clave = claveDe(termino.el);
    let entrada = porClave.get(clave);
    if (!entrada) {
      entrada = { clave, el: termino.el, translit: termino.translit, es: [], literal: termino.literal, apariciones: [] };
      porClave.set(clave, entrada);
    }
    if (!entrada.es.includes(termino.es)) entrada.es.push(termino.es);
    entrada.literal ??= termino.literal;
    if (!entrada.apariciones.some((a) => a.href === aparicion.href)) entrada.apariciones.push(aparicion);
  }
  return [...porClave.values()].sort((a, b) => a.el.localeCompare(b.el, 'el', { sensitivity: 'base' }));
}

/** Junta todos los términos griegos del contenido publicado en este build. */
export async function terminosDelSitio(): Promise<TerminoUbicado[]> {
  const salida: TerminoUbicado[] = [];
  const agregar = (termino: Termino, href: string, donde: string, tipo: string) =>
    salida.push({ termino, aparicion: { href, donde, tipo } });

  for (const r of await regionesOrdenadas()) {
    agregar(r.data.nombre, `/region/${r.id}/`, r.data.nombre.es, 'Región');
    if (r.data.nombreCorto) agregar(r.data.nombreCorto, `/region/${r.id}/`, r.data.nombre.es, 'Región');
  }

  for (const d of await danzasVisibles()) {
    const href = `/danza/${d.id}/`;
    agregar(d.data.nombre, href, d.data.nombre.es, 'Danza');
    for (const n of d.data.otrosNombres) agregar(n, href, d.data.nombre.es, 'Danza (otro nombre)');
    if (d.data.estilo) {
      const e = ESTILO[d.data.estilo];
      agregar({ es: e.es, el: e.el, translit: e.translit }, href, d.data.nombre.es, 'Tipo de danza');
    }
  }

  for (const t of await trajesVisibles()) {
    const href = `/traje/${t.id}/`;
    agregar(t.data.nombre, href, t.data.nombre.es, 'Traje');
    if (t.data.localidad) agregar(t.data.localidad, href, t.data.nombre.es, 'Localidad');
    for (const p of t.data.prendas) agregar(p.termino, `${href}#prenda-${p.id}`, t.data.nombre.es, 'Prenda');
    for (const tu of t.data.tutoriales) agregar(tu.titulo, href, t.data.nombre.es, 'Tutorial');
  }

  return salida;
}

export async function glosario(): Promise<EntradaGlosario[]> {
  return construirGlosario(await terminosDelSitio());
}
