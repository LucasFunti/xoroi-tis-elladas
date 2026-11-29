import { describe, expect, it } from 'vitest';
import { tieneGriego, tramos } from '../src/lib/griego.ts';

describe('tramos en griego', () => {
  it('separa una palabra griega dentro de una frase en español', () => {
    expect(tramos('Con la κιλότα se usa camisa negra.')).toEqual([
      { texto: 'Con la ', griego: false },
      { texto: 'κιλότα', griego: true },
      { texto: ' se usa camisa negra.', griego: false },
    ]);
  });

  it('une varias palabras griegas seguidas en un solo tramo', () => {
    expect(tramos('Ver en el Λύκειο των Ελληνίδων de Náusa')).toEqual([
      { texto: 'Ver en el ', griego: false },
      { texto: 'Λύκειο των Ελληνίδων', griego: true },
      { texto: ' de Náusa', griego: false },
    ]);
  });

  it('incluye el apóstrofo póntico y la puntuación entre palabras griegas', () => {
    expect(tramos('γιλέκ’')).toEqual([{ texto: 'γιλέκ’', griego: true }]);
    expect(tramos('Πόντος - Δέσιμο Πασλούκ')).toEqual([{ texto: 'Πόντος - Δέσιμο Πασλούκ', griego: true }]);
  });

  it('deja intacto el texto sin griego', () => {
    expect(tramos('Solo español.')).toEqual([{ texto: 'Solo español.', griego: false }]);
    expect(tieneGriego('Solo español.')).toBe(false);
    expect(tieneGriego('Pentozali · Πεντοζάλι')).toBe(true);
  });
});
