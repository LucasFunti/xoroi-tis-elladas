/**
 * Asignación de unidades administrativas a regiones de danza.
 *
 * Las regiones de danza son culturales, no administrativas. Partimos de las
 * unidades NUTS-3 de Eurostat (≈ prefecturas griegas, provincias turcas) y las
 * agrupamos. Donde el límite cultural no coincide con el administrativo hay
 * una excepción explícita en `EXCEPCIONES`.
 */

export const REGION_IDS = [
  'macedonia',
  'tracia',
  'epiro',
  'tesalia',
  'roumeli',
  'peloponeso',
  'jonicas',
  'cicladas',
  'dodecaneso',
  'egeo-norte',
  'creta',
  'ponto',
  'asia-menor',
] as const;

export type RegionId = (typeof REGION_IDS)[number];

/** Regiones históricas fuera de la Grecia actual: se dibujan con otro estilo. */
export const HISTORICAS: readonly RegionId[] = ['ponto', 'asia-menor'];

/** Código NUTS-3 (2021) → región de danza. */
export const NUTS_A_REGION: Record<string, RegionId> = {
  // Macedonia: Occidental, Central y la parte macedonia de «Macedonia Oriental y Tracia»
  EL521: 'macedonia', // Imathía
  EL522: 'macedonia', // Tesalónica
  EL523: 'macedonia', // Kilkís
  EL524: 'macedonia', // Pella
  EL525: 'macedonia', // Piería
  EL526: 'macedonia', // Serres
  EL527: 'macedonia', // Calcídica (incluye Monte Athos)
  EL531: 'macedonia', // Grevená, Kozani
  EL532: 'macedonia', // Kastoriá
  EL533: 'macedonia', // Flórina
  EL514: 'macedonia', // Drama
  EL515: 'macedonia', // Kavala y la isla de Tasos

  // Tracia (incluye la isla de Samotracia, que pertenece a Evros)
  EL511: 'tracia', // Evros
  EL512: 'tracia', // Xanthi
  EL513: 'tracia', // Rodópi

  // Epiro
  EL541: 'epiro', // Arta, Préveza
  EL542: 'epiro', // Thesprotía
  EL543: 'epiro', // Ioánnina

  // Tesalia (incluye las Espóradas del norte: Skiathos, Skópelos, Alónnisos)
  EL611: 'tesalia', // Kardítsa, Tríkala
  EL612: 'tesalia', // Lárisa
  EL613: 'tesalia', // Magnisía, Espóradas

  // Grecia Central / Roúmeli (incluye Ática, Eubea y Skyros)
  EL301: 'roumeli',
  EL302: 'roumeli',
  EL303: 'roumeli',
  EL304: 'roumeli',
  EL305: 'roumeli',
  EL306: 'roumeli',
  EL307: 'roumeli', // El Pireo e islas del Sarónico (ver EXCEPCIONES)
  EL631: 'roumeli', // Etoloacarnania
  EL641: 'roumeli', // Beocia
  EL642: 'roumeli', // Eubea (y Skyros)
  EL643: 'roumeli', // Evritanía
  EL644: 'roumeli', // Ftiótida
  EL645: 'roumeli', // Fócida

  // Peloponeso
  EL632: 'peloponeso', // Acaya
  EL633: 'peloponeso', // Élide
  EL651: 'peloponeso', // Argólida, Arcadia
  EL652: 'peloponeso', // Corintia
  EL653: 'peloponeso', // Laconia, Mesenia

  // Islas Jónicas (Eptánisa)
  EL621: 'jonicas', // Zante
  EL622: 'jonicas', // Corfú
  EL623: 'jonicas', // Ítaca, Cefalonia
  EL624: 'jonicas', // Léucade

  // Egeo
  EL422: 'cicladas',
  EL421: 'dodecaneso',
  EL411: 'egeo-norte', // Lesbos, Lemnos
  EL412: 'egeo-norte', // Icaria, Samos
  EL413: 'egeo-norte', // Quíos

  // Creta
  EL431: 'creta',
  EL432: 'creta',
  EL433: 'creta',
  EL434: 'creta',

  // Ponto: costa sudeste del Mar Negro y su interior inmediato
  TR823: 'ponto', // Sinope (Σινώπη)
  TR831: 'ponto', // Samsun (Σαμψούντα, Πάφρα)
  TR902: 'ponto', // Ordu (Κοτύωρα)
  TR903: 'ponto', // Giresun (Κερασούντα)
  TR901: 'ponto', // Trebisonda (Τραπεζούντα)
  TR906: 'ponto', // Gümüşhane (Αργυρούπολη)
  TR904: 'ponto', // Rize (Ριζούντα)

  // Asia Menor: costa egea (Esmirna, Aivalí) + Capadocia
  TR310: 'asia-menor', // Esmirna (Σμύρνη, Ερυθραία)
  TR331: 'asia-menor', // Manisa (Μαγνησία)
  TR321: 'asia-menor', // Aydın (Αϊδίνιο)
  TR221: 'asia-menor', // Balıkesir (Αϊβαλί, Κυδωνίες)
  TR714: 'asia-menor', // Nevşehir (Σινασός)
  TR713: 'asia-menor', // Niğde (Μιστί)
  TR712: 'asia-menor', // Aksaray (Γκέλβερι / Καρβάλη)
  TR721: 'asia-menor', // Kayseri (Καισάρεια, Φάρασα)
};

type Excepcion = {
  nuts: string;
  descripcion: string;
  /** Se aplica a los polígonos de la unidad cuyo centroide [lon, lat] cumple la condición. */
  aplica: (lon: number, lat: number) => boolean;
  region: RegionId;
};

/**
 * Polígonos sueltos que culturalmente pertenecen a otra región que la de su
 * unidad administrativa.
 */
export const EXCEPCIONES: Excepcion[] = [
  {
    nuts: 'EL307',
    descripcion:
      'Citera (Κύθηρα) y Anticitera dependen administrativamente de Ática, pero son una de las siete islas Jónicas (Επτάνησα).',
    aplica: (_lon, lat) => lat < 36.6,
    region: 'jonicas',
  },
  {
    nuts: 'EL307',
    descripcion:
      'Trecenia y Metana dependen de Ática pero están en la península del Peloponeso.',
    aplica: (lon, lat) => lon > 23.2 && lon < 23.45 && lat > 37.45 && lat < 37.62,
    region: 'peloponeso',
  },
];

/** Región de danza de un polígono, o `undefined` si la unidad queda fuera del mapa. */
export function regionDe(nuts: string, lon: number, lat: number): RegionId | undefined {
  const base = NUTS_A_REGION[nuts];
  if (!base) return undefined;
  const exc = EXCEPCIONES.find((e) => e.nuts === nuts && e.aplica(lon, lat));
  return exc ? exc.region : base;
}
