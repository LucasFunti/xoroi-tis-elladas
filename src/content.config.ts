import { defineCollection, reference, type ImageFunction } from 'astro:content';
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
export const LICENCIAS_LIBRES = ['Dominio público', 'CC0', 'CC BY 2.0', 'CC BY 2.5', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 2.5', 'CC BY-SA 3.0', 'CC BY-SA 4.0'] as const;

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

/**
 * Imagen descargada al repo. Solo se aceptan licencias libres (dominio público,
 * CC0, CC BY, CC BY-SA): por eso todos los campos de crédito son obligatorios.
 * Las imágenes sin licencia libre no se descargan ni se incrustan: van en
 * `enlaces`, como vínculo externo.
 */
const imagenLocal = (image: ImageFunction) =>
  z.object({
    src: image(),
    alt: z.string().min(1),
    autor: z.string().min(1),
    licencia: z.enum(LICENCIAS_LIBRES),
    licencia_url: z.url(),
    /** Dónde está publicada (p. ej. «Wikimedia Commons»). */
    fuente: z.string().min(1),
    /** Página del archivo original, no la URL directa del .jpg. */
    url_original: z.url(),
    /** Qué se le cambió (recorte, etc.). CC BY-SA obliga a indicarlo. */
    modificaciones: z.string().optional(),
  });

/**
 * Un traje es un JSON en `src/content/trajes/<región>/<id>.json`.
 * Los hotspots pertenecen a una imagen concreta (`vistas`), no a la prenda:
 * así un traje puede tener vista de frente y de espalda.
 */
const trajes = defineCollection({
  loader: glob({
    pattern: '**/*.json',
    base: './src/content/trajes',
    generateId: ({ entry }) => entry.split('/').pop()!.replace(/\.json$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      region: reference('regiones'),
      nombre: termino,
      genero: z.enum(['hombre', 'mujer']),
      /** Variante dentro de la región, en español (p. ej. «de fiesta», «de novia»). */
      variante: z.string().optional(),
      /** Pueblo o zona de donde es esta variante. */
      localidad: termino.optional(),
      /** Una línea para el listado de la región. */
      resumen: z.string().min(1).max(160),
      descripcion: z.string().min(1),
      vistas: z
        .array(
          z.object({
            imagen: imagenLocal(image),
            /** Posición de cada prenda sobre la imagen, en % (0–100) desde arriba a la izquierda. */
            hotspots: z
              .array(z.object({ prenda: z.string(), x: z.number().min(0).max(100), y: z.number().min(0).max(100) }))
              .default([]),
          }),
        )
        .default([]),
      prendas: z
        .array(
          z.object({
            id: z.string().regex(/^[a-z0-9-]+$/),
            termino,
            /** Qué es y para qué sirve. */
            descripcion: z.string().min(1),
            fuentes: z.array(fuente).min(1, 'Toda prenda necesita al menos una fuente'),
          }),
        )
        .min(1),
      /**
       * Videos que muestran cómo se pone el traje o una prenda. Cuando hay una
       * fuente con los pasos, eso va en `tutoriales`; esto es solo el video.
       */
      videos: z
        .array(
          z.object({
            youtubeId: z.string().regex(/^[\w-]{11}$/),
            canal: z.string().min(1),
            titulo: z.string().min(1),
            /** Qué muestra, en español (una línea). */
            muestra: z.string().min(1),
            /** id de la prenda que muestra, si es una sola. */
            prenda: z.string().optional(),
            inicio: z.number().int().nonnegative().optional(),
          }),
        )
        .default([]),
      /** Imágenes sin licencia libre (museos, ballets): solo el enlace, nunca la imagen. */
      enlaces: z.array(z.object({ etiqueta: z.string().min(1), sitio: z.string().min(1), url: z.url() })).default([]),
      tutoriales: z
        .array(
          z.object({
            titulo: termino,
            pasos: z
              .array(
                z.object({
                  texto: z.string().min(1),
                  imagen: imagenLocal(image).optional(),
                  /** Video del paso; `inicio` es el segundo en que empieza este paso. */
                  video: z
                    .object({
                      youtubeId: z.string().regex(/^[\w-]{11}$/),
                      canal: z.string().min(1),
                      titulo: z.string().min(1),
                      inicio: z.number().int().nonnegative().optional(),
                    })
                    .optional(),
                }),
              )
              .min(1),
            fuentes: z.array(fuente).min(1),
          }),
        )
        .default([]),
      fuentes: z.array(fuente).min(1, 'Todo traje necesita al menos una fuente'),
      verificado: z.boolean(),
    })
    .refine((t) => t.vistas.every((v) => v.hotspots.every((h) => t.prendas.some((p) => p.id === h.prenda))), {
      message: 'Cada hotspot tiene que apuntar al id de una prenda de este traje',
    })
    .refine((t) => t.videos.every((v) => !v.prenda || t.prendas.some((p) => p.id === v.prenda)), {
      message: 'El `prenda` de un video tiene que ser el id de una prenda de este traje',
    }),
});

export const collections = { regiones, danzas, trajes };
