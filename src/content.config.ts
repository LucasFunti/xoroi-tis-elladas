import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Un término siempre lleva español + griego + transliteración.
 * El criterio de transliteración está en docs/transliteracion.md.
 */
export const termino = z.object({
  es: z.string().min(1),
  el: z.string().min(1),
  translit: z.string().min(1),
  /** Traducción literal, si aporta (p. ej. Πεντοζάλι → «cinco pasos»). */
  literal: z.string().optional(),
});
export type Termino = z.infer<typeof termino>;

const regiones = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/regiones' }),
  schema: z.object({
    nombre: termino,
    /** Nombre corto para la etiqueta del mapa, si el completo no entra. */
    nombreCorto: termino.optional(),
    intro: z.string().min(1),
    orden: z.number().int().positive(),
    /** Región histórica fuera de la Grecia actual (Ponto, Asia Menor). */
    historica: z.boolean().default(false),
    estado: z.enum(['completa', 'proximamente']),
  }),
});

export const collections = { regiones };
