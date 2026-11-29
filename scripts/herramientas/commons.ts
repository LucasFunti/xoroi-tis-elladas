/**
 * Consultar y descargar imágenes de Wikimedia Commons con su licencia.
 *
 *   npx tsx scripts/herramientas/commons.ts buscar "Cretan costume"
 *   npx tsx scripts/herramientas/commons.ts info "File:Nombre.jpg"
 *   npx tsx scripts/herramientas/commons.ts descargar "File:Nombre.jpg" src/assets/img/creta/nombre.jpg
 *
 * `info` imprime autor, licencia y URLs tal como hay que copiarlos al contenido.
 * `descargar` baja una versión de hasta 1600 px y se niega si la licencia no es libre.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'xoroi-tis-elladas/0.1 (https://github.com/LucasFunti/xoroi-tis-elladas; sitio educativo sobre danza griega)';
const LIBRES = /^(public domain|pd|cc0|cc by(-sa)? [234]\.[05])/i;

async function api(params: Record<string, string>) {
  const url = `${API}?${new URLSearchParams({ format: 'json', origin: '*', ...params })}`;
  const res = await pedir(url);
  return res.json() as Promise<any>;
}

/** Commons limita los pedidos automáticos: ante un 429 se espera lo que indique y se reintenta. */
async function pedir(url: string, intentos = 5): Promise<Response> {
  for (let i = 1; ; i++) {
    const res = await fetch(url, { headers: { 'user-agent': UA } });
    if (res.ok) return res;
    if (res.status !== 429 || i === intentos) throw new Error(`Commons respondió ${res.status}`);
    const espera = Number(res.headers.get('retry-after') ?? 20) + 2;
    console.error(`  (Commons pide esperar ${espera} s; intento ${i} de ${intentos})`);
    await new Promise((r) => setTimeout(r, espera * 1000));
  }
}

const limpio = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export async function info(titulo: string) {
  const d = await api({
    action: 'query',
    titles: titulo,
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: '1600',
  });
  const pagina: any = Object.values(d.query.pages)[0];
  const ii = pagina?.imageinfo?.[0];
  if (!ii) return null;
  const m = ii.extmetadata ?? {};
  return {
    titulo: pagina.title as string,
    autor: limpio(m.Artist?.value) || '(sin autor declarado)',
    licencia: limpio(m.LicenseShortName?.value),
    licencia_url: (m.LicenseUrl?.value as string) ?? '',
    url_original: ii.descriptionurl as string,
    descripcion: limpio(m.ImageDescription?.value).slice(0, 300),
    fecha: limpio(m.DateTimeOriginal?.value),
    ancho: ii.width as number,
    alto: ii.height as number,
    descarga: (ii.thumburl ?? ii.url) as string,
  };
}

const [, , cmd, arg, destino] = process.argv;
if (cmd === 'buscar' && arg) {
  const d = await api({ action: 'query', list: 'search', srsearch: arg, srnamespace: '6', srlimit: '25' });
  for (const r of d.query.search) console.log(r.title);
} else if (cmd === 'info' && arg) {
  const i = await info(arg);
  if (!i) {
    console.error('✗ No existe ese archivo en Commons');
    process.exit(1);
  }
  console.log(JSON.stringify({ ...i, libre: LIBRES.test(i.licencia) }, null, 2));
} else if (cmd === 'descargar' && arg && destino) {
  const i = await info(arg);
  if (!i) throw new Error('No existe ese archivo en Commons');
  if (!LIBRES.test(i.licencia)) throw new Error(`Licencia no libre («${i.licencia}»): no se descarga`);
  const res = await pedir(i.descarga);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, Buffer.from(await res.arrayBuffer()));
  console.log(`✓ ${destino}\n${JSON.stringify(i, null, 2)}`);
} else if (cmd) {
  console.error('Uso: commons.ts buscar "<texto>" | info "File:X.jpg" | descargar "File:X.jpg" <destino>');
  process.exit(1);
}
