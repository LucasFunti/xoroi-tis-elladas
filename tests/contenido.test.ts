import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// `astro:content` solo existe dentro de Astro; acá se prueba la lógica pura.
vi.mock('astro:content', () => ({ getCollection: async () => [] }));
const { mostrarSinVerificar } = await import('../src/lib/contenido.ts');

describe('contenido sin verificar', () => {
  it('se muestra en desarrollo y en los previews', () => {
    expect(mostrarSinVerificar({})).toBe(true);
    expect(mostrarSinVerificar({ VERCEL_ENV: 'preview' })).toBe(true);
  });

  it('se oculta en producción', () => {
    expect(mostrarSinVerificar({ VERCEL_ENV: 'production' })).toBe(false);
  });

  it('MOSTRAR_SIN_VERIFICAR fuerza el comportamiento', () => {
    expect(mostrarSinVerificar({ VERCEL_ENV: 'production', MOSTRAR_SIN_VERIFICAR: '1' })).toBe(true);
    expect(mostrarSinVerificar({ VERCEL_ENV: 'preview', MOSTRAR_SIN_VERIFICAR: '0' })).toBe(false);
  });
});

describe('archivos de danzas', () => {
  const base = 'src/content/danzas';
  const archivos = readdirSync(base, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith('.md'));

  it('los ids (nombre de archivo) no se repiten entre regiones', () => {
    const ids = archivos.map((f) => f.split('/').pop());
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('cada danza está en la carpeta de su región principal', () => {
    for (const f of archivos) {
      const texto = readFileSync(join(base, f), 'utf8');
      const principal = /^regiones:\s*\[\s*([\w-]+)/m.exec(texto)?.[1];
      expect(principal, f).toBe(f.split('/')[0]);
    }
  });

  it('el griego del cuerpo va marcado con lang="el"', () => {
    for (const f of archivos) {
      const cuerpo = readFileSync(join(base, f), 'utf8').split(/^---$/m).slice(2).join('---');
      const sinMarcado = cuerpo.replace(/<span lang="el">[^<]*<\/span>/g, '');
      expect(sinMarcado, f).not.toMatch(/[Ͱ-Ͽἀ-῿]/);
    }
  });
});
