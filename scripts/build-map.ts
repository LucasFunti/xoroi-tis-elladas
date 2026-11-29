/**
 * Genera `src/data/mapa.json`: los paths SVG del mapa de regiones de danza.
 *
 *   npm run mapa
 *
 * Se corre a mano cuando cambia la asignación de regiones (`regiones-map.ts`)
 * y el resultado se commitea. En runtime no hay ninguna librería de mapas.
 *
 * Datos: Eurostat/GISCO vía Nuts2json (NUTS 2021, escala 1:3M).
 * © EuroGeographics para los límites administrativos.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoConicConformal } from 'd3-geo';
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { merge } from 'topojson-client';
import { topology } from 'topojson-server';
import { presimplify, simplify } from 'topojson-simplify';
import { HISTORICAS, REGION_IDS, regionDe, type RegionId } from './regiones-map.ts';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(RAIZ, 'scripts', '.cache');
const BASE = 'https://raw.githubusercontent.com/eurostat/Nuts2json/master/pub/v2/2021/4326/03M';

/** Ancho del lienzo en unidades SVG; el alto sale de la proyección. */
const ANCHO = 1200;
const MARGEN = 14;
/** Países que se dibujan como fondo (tierra no clickeable). Grecia se arma con las regiones. */
const FONDO = ['TR', 'AL', 'MK', 'BG', 'RS', 'ME', 'RO', 'GE', 'CY', 'IT', 'SY', 'AM', 'UA', 'RU', 'MD'];
/**
 * Umbrales de simplificación (grados²): triángulos más chicos se descartan.
 * `detalle` es el mapa de la home; `mini` el de las fichas de región.
 */
const UMBRAL = { detalle: 4e-5, mini: 2e-3 };

type Props = { id: string; na?: string };
type FC = FeatureCollection<Polygon | MultiPolygon, Props>;

async function cargar(nombre: string): Promise<FC> {
  const ruta = join(CACHE, nombre);
  if (!existsSync(ruta)) {
    mkdirSync(CACHE, { recursive: true });
    const res = await fetch(`${BASE}/${nombre}`);
    if (!res.ok) throw new Error(`No se pudo descargar ${nombre}: ${res.status}`);
    writeFileSync(ruta, Buffer.from(await res.arrayBuffer()));
  }
  return JSON.parse(readFileSync(ruta, 'utf8'));
}

function poligonos(f: Feature<Polygon | MultiPolygon, Props>): Position[][][] {
  return f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
}

function centroideSimple(anillo: Position[]): [number, number] {
  let x = 0;
  let y = 0;
  for (const p of anillo) {
    x += p[0];
    y += p[1];
  }
  return [x / anillo.length, y / anillo.length];
}

const nuts3 = await cargar('nutsrg_3.json');
const paises = await cargar('cntrg.json');

// 1. Cada polígono de cada unidad NUTS-3 → su región de danza.
const piezas: Feature<Polygon, { region: RegionId | 'fondo' }>[] = [];
const sinAsignar = new Set<string>();
for (const f of nuts3.features) {
  const id = f.properties.id;
  for (const coords of poligonos(f)) {
    const [lon, lat] = centroideSimple(coords[0]);
    const region = regionDe(id, lon, lat);
    if (region) {
      piezas.push({ type: 'Feature', properties: { region }, geometry: { type: 'Polygon', coordinates: coords } });
    } else if (id.startsWith('EL')) {
      sinAsignar.add(id);
    }
  }
}
if (sinAsignar.size) throw new Error(`Unidades griegas sin región: ${[...sinAsignar].join(', ')}`);

for (const f of paises.features) {
  if (!FONDO.includes(f.properties.id)) continue;
  for (const coords of poligonos(f)) {
    piezas.push({ type: 'Feature', properties: { region: 'fondo' }, geometry: { type: 'Polygon', coordinates: coords } });
  }
}

// 2. Proyección: cónica conforme centrada entre el Jónico y el Ponto, ajustada a las regiones.
const soloRegiones: FeatureCollection = {
  type: 'FeatureCollection',
  features: piezas.filter((p) => p.properties.region !== 'fondo'),
};
// d3-geo interpreta el sentido de los anillos de forma esférica; para ajustar el
// encuadre usamos solo los puntos, que no dependen del sentido.
const puntos = {
  type: 'MultiPoint' as const,
  coordinates: soloRegiones.features.flatMap((f) => (f.geometry as Polygon).coordinates[0]),
};
const proyeccion = geoConicConformal().parallels([35.5, 41]).rotate([-30.5, 0]);
proyeccion.fitWidth(ANCHO - 2 * MARGEN, puntos);
const [tx, ty] = proyeccion.translate();
proyeccion.translate([tx + MARGEN, ty + MARGEN]);
const ys = puntos.coordinates.map((p) => proyeccion(p as [number, number])![1]);
// Aire extra abajo para la etiqueta de Creta.
const ALTO = Math.ceil(Math.max(...ys) + MARGEN + 30);

// 3. Topología común (bordes compartidos sin huecos) → simplificar → disolver por región.
function construir(umbral: number) {
  // Los tipos de topojson no modelan `properties` propias: se trabaja sin tipar adentro.
  const entrada = { piezas: { type: 'FeatureCollection', features: piezas } } as never;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const simple: any = simplify(presimplify(topology(entrada, 1e6) as never), umbral);
  const geoms: { properties: { region: string } }[] = simple.objects.piezas.geometries;
  return (r: string): MultiPolygon => merge(simple, geoms.filter((g) => g.properties.region === r) as never);
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Proyecta un MultiPolygon y lo escribe como atributo `d`, descartando lo que cae fuera del lienzo. */
function aPath(mp: MultiPolygon, minPuntos = 4): { d: string; anillos: [number, number][][] } {
  let d = '';
  const exteriores: [number, number][][] = [];
  for (const pol of mp.coordinates) {
    pol.forEach((anillo, i) => {
      const pts = anillo.map((p) => proyeccion(p as [number, number]) as [number, number]);
      const dentro = pts.some(([x, y]) => x > -40 && x < ANCHO + 40 && y > -40 && y < ALTO + 40);
      if (!dentro || pts.length < minPuntos) return;
      const acotado = pts.map(([x, y]) => [
        r1(Math.max(-60, Math.min(ANCHO + 60, x))),
        r1(Math.max(-60, Math.min(ALTO + 60, y))),
      ]) as [number, number][];
      // Sin repetir puntos consecutivos idénticos tras el redondeo.
      const limpio = acotado.filter((p, j) => j === 0 || p[0] !== acotado[j - 1][0] || p[1] !== acotado[j - 1][1]);
      if (limpio.length < 3) return;
      d += 'M' + limpio.map((p) => p.join(',')).join('L') + 'Z';
      if (i === 0) exteriores.push(limpio);
    });
  }
  return { d, anillos: exteriores };
}

function area(anillo: [number, number][]): number {
  let a = 0;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    a += anillo[j][0] * anillo[i][1] - anillo[i][0] * anillo[j][1];
  }
  return Math.abs(a / 2);
}

function caja(anillos: [number, number][][]): [number, number, number, number] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const a of anillos) for (const [x, y] of a) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return [r1(x0), r1(y0), r1(x1), r1(y1)];
}

const detalle = construir(UMBRAL.detalle);
const mini = construir(UMBRAL.mini);

const regiones = REGION_IDS.map((id) => {
  const grande = aPath(detalle(id));
  const chico = aPath(mini(id));
  if (!grande.d) throw new Error(`La región ${id} quedó sin geometría`);
  return {
    id,
    historica: HISTORICAS.includes(id),
    d: grande.d,
    dMini: chico.d,
    /** Caja [x0, y0, x1, y1] en unidades del lienzo. */
    caja: caja(grande.anillos),
    /** Superficie relativa, para ordenar el dibujo (las chicas arriba). */
    area: Math.round(grande.anillos.reduce((s, a) => s + area(a), 0)),
  };
});

const salida = {
  ancho: ANCHO,
  alto: ALTO,
  fondo: aPath(detalle('fondo')).d,
  fondoMini: aPath(mini('fondo'), 8).d,
  regiones,
  atribucion: {
    texto: 'Límites administrativos: © EuroGeographics. Fuente: Eurostat/GISCO (NUTS 2021).',
    url: 'https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units/territorial-units-statistics',
  },
};

const destino = join(RAIZ, 'src', 'data', 'mapa.json');
writeFileSync(destino, JSON.stringify(salida) + '\n');
const kb = (s: string) => (s.length / 1024).toFixed(0) + ' kB';
console.log(`mapa.json ${ANCHO}×${ALTO}`);
console.log(`  detalle: ${kb(salida.fondo + regiones.map((r) => r.d).join(''))}`);
console.log(`  mini:    ${kb(salida.fondoMini + regiones.map((r) => r.dMini).join(''))}`);
for (const r of regiones) console.log(`  ${r.id.padEnd(12)} caja ${r.caja.join(' ')} área ${r.area}`);
