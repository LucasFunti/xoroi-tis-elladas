import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NUTS_A_REGION, REGION_IDS, regionDe } from '../scripts/regiones-map.ts';
import mapa from '../src/data/mapa.json';

describe('asignación de regiones de danza', () => {
  it('las 13 regiones tienen al menos una unidad asignada', () => {
    const usadas = new Set(Object.values(NUTS_A_REGION));
    expect([...usadas].sort()).toEqual([...REGION_IDS].sort());
    expect(REGION_IDS).toHaveLength(13);
  });

  it('las 52 unidades NUTS-3 de Grecia están asignadas', () => {
    expect(Object.keys(NUTS_A_REGION).filter((k) => k.startsWith('EL'))).toHaveLength(52);
  });

  it('Citera va con las Jónicas aunque dependa de Ática', () => {
    expect(regionDe('EL307', 22.99, 36.25)).toBe('jonicas');
  });

  it('Trecenia va con el Peloponeso; El Pireo y Egina quedan en Roúmeli', () => {
    expect(regionDe('EL307', 23.37, 37.52)).toBe('peloponeso');
    expect(regionDe('EL307', 23.64, 37.97)).toBe('roumeli');
    expect(regionDe('EL307', 23.49, 37.73)).toBe('roumeli');
  });

  it('Tasos queda en Macedonia y Samotracia en Tracia', () => {
    expect(regionDe('EL515', 24.67, 40.68)).toBe('macedonia');
    expect(regionDe('EL511', 25.59, 40.45)).toBe('tracia');
  });

  it('lo que no está en la tabla queda fuera del mapa (Chipre, Estambul)', () => {
    expect(regionDe('CY000', 33.2, 35)).toBeUndefined();
    expect(regionDe('TR100', 29, 41)).toBeUndefined();
  });
});

describe('mapa generado y contenido', () => {
  const archivos = readdirSync('src/content/regiones').map((f) => f.replace('.json', ''));

  it('hay un archivo de contenido por cada región y ninguno de más', () => {
    expect(archivos.sort()).toEqual([...REGION_IDS].sort());
  });

  it('mapa.json trae geometría para cada región, dentro del lienzo', () => {
    expect(mapa.regiones.map((r) => r.id).sort()).toEqual([...REGION_IDS].sort());
    for (const r of mapa.regiones) {
      expect(r.d.length, r.id).toBeGreaterThan(50);
      expect(r.dMini.length, r.id).toBeGreaterThan(20);
      const [x0, y0, x1, y1] = r.caja;
      expect(x0).toBeGreaterThanOrEqual(0);
      expect(y0).toBeGreaterThanOrEqual(0);
      expect(x1).toBeLessThanOrEqual(mapa.ancho);
      expect(y1).toBeLessThanOrEqual(mapa.alto);
    }
  });

  it('las regiones históricas del contenido coinciden con las del mapa', () => {
    for (const r of mapa.regiones) {
      const dato = JSON.parse(readFileSync(`src/content/regiones/${r.id}.json`, 'utf8'));
      expect(dato.historica, r.id).toBe(r.historica);
    }
  });

  it('todo nombre griego lleva acento o es monosílabo, y tiene transliteración', () => {
    for (const id of archivos) {
      const { nombre } = JSON.parse(readFileSync(`src/content/regiones/${id}.json`, 'utf8'));
      expect(nombre.el).toMatch(/[Ͱ-Ͽ]/);
      expect(nombre.el).toMatch(/[άέήίόύώΆΈΉΊΌΎΏ]/);
      expect(nombre.translit).toMatch(/^[\p{Script=Latin}\s/]+$/u);
    }
  });
});
