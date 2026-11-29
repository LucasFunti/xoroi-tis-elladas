/**
 * Después del build: todo texto en griego de las páginas generadas tiene que
 * estar dentro de un elemento con lang="el". Falla si encuentra griego suelto.
 *
 * Se excluye el <head> (el <title> no admite marcado) y el contenido de
 * <script> y <style>.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse, type HTMLElement, type Node } from 'node-html-parser';

const DIST = 'dist';
const GRIEGO = /[Ͱ-Ͽἀ-῿]/;
const paginas = readdirSync(DIST, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));

let problemas = 0;
for (const pagina of paginas) {
  const raiz = parse(readFileSync(join(DIST, pagina), 'utf8'), { comment: false });
  const body = raiz.querySelector('body');
  if (!body) continue;
  const recorrer = (nodo: Node, enGriego: boolean) => {
    if (nodo.nodeType === 3) {
      const texto = nodo.text.trim();
      if (!enGriego && GRIEGO.test(texto)) {
        problemas++;
        if (problemas <= 40) console.log(`  ✗ ${pagina}: «${texto.slice(0, 80)}»`);
      }
      return;
    }
    const el = nodo as HTMLElement;
    const tag = el.rawTagName?.toLowerCase();
    if (tag === 'script' || tag === 'style') return;
    const lang = el.getAttribute?.('lang');
    const dentro = lang ? lang === 'el' : enGriego;
    for (const hijo of el.childNodes) recorrer(hijo, dentro);
  };
  recorrer(body, false);
}

if (problemas) {
  console.log(`\n${problemas} texto(s) en griego sin lang="el" en ${paginas.length} páginas.`);
  process.exit(1);
}
console.log(`Griego marcado correctamente en las ${paginas.length} páginas.`);
