import type { ESTILOS, FORMACIONES, QUIENES } from '../content.config.ts';

/**
 * Vocabulario fijo de la ficha de danza: cada valor del schema con su nombre
 * en español y en griego. Al agregar un valor al schema, TypeScript obliga a
 * completarlo acá.
 */
type Par = { es: string; el: string };

export const FORMACION: Record<(typeof FORMACIONES)[number], Par> = {
  'circulo-abierto': { es: 'Círculo abierto', el: 'ανοιχτός κύκλος' },
  'circulo-cerrado': { es: 'Círculo cerrado', el: 'κλειστός κύκλος' },
  pareja: { es: 'En pareja', el: 'ζευγαρωτός' },
  linea: { es: 'En línea', el: 'σε γραμμή' },
  solista: { es: 'Solista', el: 'μοναχικός' },
  enfrentados: { es: 'Enfrentados', el: 'αντικριστός' },
};

export const ESTILO: Record<(typeof ESTILOS)[number], Par & { translit: string; nota: string }> = {
  sirtos: { es: 'Arrastrado', el: 'συρτός', translit: 'sirtós', nota: 'pasos deslizados, sin despegar los pies del suelo' },
  pidijtos: { es: 'Saltado', el: 'πηδηχτός', translit: 'pidijtós', nota: 'con saltos y pasos elevados' },
  mixto: { es: 'Mixto', el: 'συρτός και πηδηχτός', translit: 'sirtós ke pidijtós', nota: 'combina pasos arrastrados y saltados' },
};

export const QUIEN: Record<(typeof QUIENES)[number], Par> = {
  hombres: { es: 'Hombres', el: 'άντρες' },
  mujeres: { es: 'Mujeres', el: 'γυναίκες' },
  mixta: { es: 'Hombres y mujeres', el: 'άντρες και γυναίκες' },
};

export const GENERO: Record<'hombre' | 'mujer', Par> = {
  hombre: { es: 'De hombre', el: 'ανδρική' },
  mujer: { es: 'De mujer', el: 'γυναικεία' },
};
