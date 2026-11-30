import { describe, expect, it, vi } from 'vitest';

vi.mock('astro:content', () => ({ getCollection: async () => [], getEntry: async () => undefined }));
const { claveDe, construirGlosario, letraDe } = await import('../src/lib/glosario.ts');

const t = (el: string, es: string, translit = 'x') => ({ el, es, translit });
const a = (href: string, tipo = 'Prenda') => ({ href, donde: href, tipo });

describe('glosario', () => {
  it('une el mismo término aunque cambie la mayúscula o el apóstrofo póntico', () => {
    expect(claveDe('Γιλέκ’')).toBe(claveDe('γιλέκ'));
    const g = construirGlosario([
      { termino: t('ταραπουλούζ', 'Faja de seda'), aparicion: a('/traje/a/') },
      { termino: t('ταραπουλούζ’', 'Faja de seda'), aparicion: a('/traje/b/') },
    ]);
    expect(g).toHaveLength(1);
    expect(g[0].apariciones.map((x) => x.href)).toEqual(['/traje/a/', '/traje/b/']);
  });

  it('junta las traducciones distintas sin repetir', () => {
    const g = construirGlosario([
      { termino: t('καμίς', 'Camisa'), aparicion: a('/traje/a/') },
      { termino: t('καμίς', 'Camisa'), aparicion: a('/traje/b/') },
      { termino: t('καμίς', 'Camisa interior'), aparicion: a('/traje/c/') },
    ]);
    expect(g[0].es).toEqual(['Camisa', 'Camisa interior']);
  });

  it('no repite un mismo enlace', () => {
    const g = construirGlosario([
      { termino: t('Ρούμελη', 'Roúmeli'), aparicion: a('/region/roumeli/', 'Región') },
      { termino: t('Ρούμελη', 'Roúmeli'), aparicion: a('/region/roumeli/', 'Región') },
    ]);
    expect(g[0].apariciones).toHaveLength(1);
  });

  it('ordena alfabéticamente en griego, ignorando acentos', () => {
    const g = construirGlosario([
      { termino: t('Ωμέγα', 'z'), aparicion: a('/1/') },
      { termino: t('άλφα', 'a'), aparicion: a('/2/') },
      { termino: t('Βήτα', 'b'), aparicion: a('/3/') },
    ]);
    expect(g.map((e) => e.el)).toEqual(['άλφα', 'Βήτα', 'Ωμέγα']);
  });

  it('agrupa por letra inicial sin acento', () => {
    expect(letraDe('Ήπειρος')).toBe('Η');
    expect(letraDe('άλφα')).toBe('Α');
  });
});
