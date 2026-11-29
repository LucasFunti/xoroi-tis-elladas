import { defineCollection, reference } from 'astro:content';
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

/** Toda afirmación del sitio tiene que poder rastrearse a una fuente con URL. */
export const fuente = z.object({
  titulo: z.string().min(1),
  url: z.url(),
  idioma: z.enum(['es', 'el', 'en']),
  /** Fecha en que se consultó, AAAA-MM-DD (YAML la lee como fecha). */
  consultado: z.coerce.date(),
});
export type Fuente = z.infer<typeof fuente>;

export const FORMACIONES = ['circulo-abierto', 'circulo-cerrado', 'pareja', 'linea', 'solista', 'enfrentados'] as const;
export const ESTILOS = ['sirtos', 'pidijtos', 'mixto'] as const;
export const QUIENES = ['hombres', 'mujeres', 'mixta'] as const;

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
  }),
});

/**
 * Una danza es un archivo Markdown en `src/content/danzas/<región>/<id>.md`.
 * El cuerpo del archivo es la descripción; el resto va en el encabezado.
 * El id es el nombre del archivo, sin la carpeta.
 */
const danzas = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/danzas',
    generateId: ({ entry }) => entry.split('/').pop()!.replace(/\.md$/, ''),
  }),
  schema: z.object({
    /** La primera es la región principal; una danza puede bailarse en varias. */
    regiones: z.array(reference('regiones')).min(1),
    nombre: termino,
    otrosNombres: z.array(termino).default([]),
    /** Una línea para el listado de la región. */
    resumen: z.string().min(1).max(160),
    /** Compás o compases, p. ej. ["2/4"] o ["7/8"]. */
    compas: z.array(z.string().regex(/^\d+\/\d+$/)).default([]),
    formacion: z.array(z.enum(FORMACIONES)).default([]),
    estilo: z.enum(ESTILOS).optional(),
    quienes: z.enum(QUIENES).optional(),
    /** Cómo se toman los bailarines, en español. */
    agarre: z.string().optional(),
    ocasion: z.array(z.string()).default([]),
    videos: z
      .array(
        z.object({
          /** Solo el ID de YouTube (11 caracteres), nunca la URL. */
          youtubeId: z.string().regex(/^[\w-]{11}$/),
          canal: z.string().min(1),
          titulo: z.string().min(1),
          /** Segundo desde el que arranca la reproducción. */
          inicio: z.number().int().nonnegative().optional(),
        }),
      )
      .default([]),
    fuentes: z.array(fuente).min(1, 'Toda danza necesita al menos una fuente'),
    /** false hasta que lo revise una persona de la Colectividad. */
    verificado: z.boolean(),
  }),
});

export const collections = { regiones, danzas };
