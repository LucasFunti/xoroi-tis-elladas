import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Tutorial from '../src/components/Tutorial.astro';

// Datos de prueba: no son contenido del sitio, solo ejercitan el componente.
const tutorial = {
  titulo: { es: 'Cómo se ata el pañuelo', el: 'Πώς δένεται το μαντήλι', translit: 'Pos dénete to mandíli' },
  pasos: [
    { texto: 'Se dobla el <span lang="el">μαντήλι</span> en triángulo.' },
    { texto: 'Se apoya sobre la frente.', video: { youtubeId: 'abcdefghijk', canal: 'Canal de prueba', titulo: 'Video de prueba', inicio: 42 } },
    { texto: 'Se anudan las puntas atrás.' },
  ],
  fuentes: [{ titulo: 'Fuente de prueba', url: 'https://example.org/', idioma: 'el' as const, consultado: new Date('2026-11-29') }],
};

describe('Tutorial', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Tutorial, { props: { tutorial, indice: 0 } });

  it('muestra los pasos numerados en orden', () => {
    const pasos = [...html.matchAll(/<li class="paso[^"]*"[^>]*>[\s\S]*?Paso (\d+):/g)].map((m) => m[1]);
    expect(pasos).toEqual(['1', '2', '3']);
    expect(html).toMatch(/<ol class="pasos/);
  });

  it('el título va en español y en griego, con el griego marcado', () => {
    expect(html).toContain('Cómo se ata el pañuelo');
    expect(html).toMatch(/<span lang="el"[^>]*>Πώς δένεται το μαντήλι<\/span>/);
  });

  it('respeta el griego marcado dentro del texto del paso', () => {
    expect(html).toContain('<span lang="el">μαντήλι</span>');
  });

  it('el video del paso usa la fachada y conserva canal, título e inicio', () => {
    expect(html).toContain('videoid="abcdefghijk"');
    expect(html).toContain('start=42');
    expect(html).toContain('Canal de prueba');
    expect(html).toContain('Video de prueba');
  });

  it('cita sus fuentes', () => {
    expect(html).toContain('href="https://example.org/"');
  });
});
