/**
 * Controles sobre el sitio ya generado (`dist/`). Corre al final de `npm run build`
 * y lo hace fallar si algo no cumple:
 *
 * 1. Todo texto en griego está dentro de un elemento con lang="el"
 *    (se excluye el <head>: el <title> no admite marcado).
 * 2. Toda imagen del contenido lleva crédito visible: cada <img> dentro de
 *    <main> tiene que estar en una tarjeta o figura que muestre «Foto: …».
 * 3. Toda imagen tiene atributo alt (vacío solo si es decorativa).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse, type HTMLElement, type Node } from 'node-html-parser';

const DIST = 'dist';
const GRIEGO = /[Ͱ-Ͽἀ-῿]/;
const paginas = readdirSync(DIST, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const errores: string[] = [];

for (const pagina of paginas) {
  const raiz = parse(readFileSync(join(DIST, pagina), 'utf8'), { comment: false });
  const body = raiz.querySelector('body');
  if (!body) continue;

  // 1. Griego marcado
  const recorrer = (nodo: Node, enGriego: boolean) => {
    if (nodo.nodeType === 3) {
      const texto = nodo.text.trim();
      if (!enGriego && GRIEGO.test(texto)) errores.push(`${pagina}: griego sin lang="el": «${texto.slice(0, 80)}»`);
      return;
    }
    const el = nodo as HTMLElement;
    const tag = el.rawTagName?.toLowerCase();
    if (tag === 'script' || tag === 'style') return;
    const lang = el.getAttribute?.('lang');
    for (const hijo of el.childNodes) recorrer(hijo, lang ? lang === 'el' : enGriego);
  };
  recorrer(body, false);

  // 2 y 3. Imágenes con alt y con crédito
  for (const img of body.querySelectorAll('img')) {
    const src = img.getAttribute('src') ?? '?';
    if (img.getAttribute('alt') === undefined) errores.push(`${pagina}: imagen sin alt: ${src}`);
    if (!img.closest('main')) continue;
    const contenedor = img.closest('figure') ?? img.closest('li') ?? img.closest('article');
    if (!contenedor || !/Foto:/.test(contenedor.text)) errores.push(`${pagina}: imagen sin crédito visible: ${src}`);
  }
}

if (errores.length) {
  for (const e of errores.slice(0, 50)) console.log(`  ✗ ${e}`);
  console.log(`\n${errores.length} problema(s) en ${paginas.length} páginas.`);
  process.exit(1);
}
console.log(`Revisión del build: ${paginas.length} páginas con el griego marcado y todas las imágenes con alt y crédito.`);
