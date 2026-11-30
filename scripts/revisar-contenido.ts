/**
 * Revisa el contenido contra internet:
 *   - cada video existe en YouTube y su canal y título coinciden con lo cargado;
 *   - cada URL de fuente, enlace e imagen original responde.
 *
 *   npm run revisar
 *
 * Sale con error si un video no coincide. Las URLs que no responden se listan
 * como advertencia: algunos sitios rechazan pedidos automáticos.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { oembed } from './herramientas/yt.ts';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const archivos = (dir: string, ext: string) =>
  readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith(ext)).map((f) => join(dir, f));

const videos: { archivo: string; id: string; canal: string; titulo: string }[] = [];
const urls = new Map<string, string>();

for (const f of archivos('src/content/danzas', '.md')) {
  const cabecera = readFileSync(f, 'utf8').split(/^---$/m)[1] ?? '';
  for (const m of cabecera.matchAll(/youtubeId:\s*(\S+)\s*\n\s*canal:\s*(.+)\n\s*titulo:\s*(.+)/g)) {
    const sinComillas = (s: string) => s.trim().replace(/^(["'])(.*)\1$/, '$2');
    videos.push({ archivo: f, id: m[1], canal: sinComillas(m[2]), titulo: sinComillas(m[3]) });
  }
  for (const m of cabecera.matchAll(/url:\s*(\S+)/g)) urls.set(m[1], f);
}
for (const f of archivos('src/content/trajes', '.json')) {
  const texto = readFileSync(f, 'utf8');
  for (const m of texto.matchAll(/"(?:url|url_original|licencia_url)":\s*"([^"]+)"/g)) urls.set(m[1], f);
  type Video = { youtubeId: string; canal: string; titulo: string };
  const traje = JSON.parse(texto) as { videos?: Video[]; tutoriales?: { pasos: { video?: Video }[] }[] };
  const deTutoriales = (traje.tutoriales ?? []).flatMap((t) => t.pasos.flatMap((p) => (p.video ? [p.video] : [])));
  for (const v of [...(traje.videos ?? []), ...deTutoriales]) videos.push({ archivo: f, id: v.youtubeId, canal: v.canal, titulo: v.titulo });
}

let errores = 0;
console.log(`Videos: ${videos.length}`);
for (const v of videos) {
  const real = await oembed(v.id).catch(() => null);
  if (!real) {
    console.log(`  ✗ ${v.id} no existe o no se puede incrustar — ${v.archivo}`);
    errores++;
  } else if (real.author_name !== v.canal || real.title !== v.titulo) {
    console.log(`  ✗ ${v.id} no coincide — ${v.archivo}\n      cargado: ${v.canal} · ${v.titulo}\n      real:    ${real.author_name} · ${real.title}`);
    errores++;
  }
}

console.log(`URLs: ${urls.size}`);
let avisos = 0;
for (const [url, archivo] of urls) {
  let estado: number | string;
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(25000) });
    estado = res.status;
  } catch (e) {
    estado = (e as Error).cause ? String(((e as Error).cause as Error).message ?? e) : String(e);
  }
  if (estado !== 200) {
    console.log(`  ! ${estado} ${url} — ${archivo}`);
    avisos++;
  }
  await new Promise((r) => setTimeout(r, 300));
}

console.log(`\n${errores} error(es) de video, ${avisos} URL(s) para mirar a mano.`);
process.exit(errores ? 1 : 0);
