import type { RegionId } from '../../scripts/regiones-map.ts';

/**
 * Dónde va la etiqueta de cada región en el mapa de la home, en unidades del
 * lienzo de `mapa.json`. Es una decisión de diseño, no un dato geográfico:
 * las regiones grandes llevan el nombre adentro; los archipiélagos, en el mar.
 */
export type Etiqueta = {
  x: number;
  y: number;
  /** `tierra`: texto claro sobre la región. `mar`: texto oscuro sobre el agua. */
  sobre: 'tierra' | 'mar';
  ancla?: 'start' | 'middle' | 'end';
};

export const ETIQUETAS: Record<RegionId, Etiqueta> = {
  macedonia: { x: 196, y: 92, sobre: 'tierra' },
  tracia: { x: 350, y: 76, sobre: 'tierra' },
  epiro: { x: 86, y: 160, sobre: 'tierra' },
  tesalia: { x: 163, y: 174, sobre: 'tierra' },
  roumeli: { x: 160, y: 236, sobre: 'tierra' },
  peloponeso: { x: 150, y: 306, sobre: 'tierra' },
  jonicas: { x: 8, y: 318, sobre: 'mar', ancla: 'start' },
  cicladas: { x: 300, y: 428, sobre: 'mar' },
  dodecaneso: { x: 470, y: 478, sobre: 'mar' },
  'egeo-norte': { x: 322, y: 196, sobre: 'mar' },
  creta: { x: 292, y: 538, sobre: 'mar' },
  ponto: { x: 990, y: 78, sobre: 'tierra' },
  'asia-menor': { x: 452, y: 236, sobre: 'tierra' },
};

/** Segunda etiqueta para la zona de Capadocia, que es parte de `asia-menor`. */
export const ETIQUETA_CAPADOCIA = {
  x: 860,
  y: 268,
  es: 'Capadocia',
  el: 'Καππαδοκία',
};
