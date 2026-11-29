/**
 * Buscar y verificar videos de YouTube sin API key.
 *
 *   npx tsx scripts/herramientas/yt.ts buscar "Πεντοζάλι Λύκειο Ελληνίδων"
 *   npx tsx scripts/herramientas/yt.ts verificar iooJ4WFK_WA
 *
 * `verificar` usa oEmbed: imprime el título y el canal EXACTOS, que son los que
 * hay que copiar en el contenido. Si falla, el video no existe o no se puede incrustar.
 */
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

export async function oembed(id: string): Promise<{ title: string; author_name: string } | null> {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  return res.ok ? ((await res.json()) as { title: string; author_name: string }) : null;
}

async function buscar(q: string, max = 15) {
  const res = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, {
    headers: { 'user-agent': UA, 'accept-language': 'el,en;q=0.8', cookie: 'CONSENT=YES+1' },
  });
  const html = await res.text();
  const m = /var ytInitialData = (\{.*?\});<\/script>/s.exec(html);
  if (!m) throw new Error('YouTube no devolvió resultados legibles');
  const filas: string[] = [];
  const recorrer = (o: unknown): void => {
    if (Array.isArray(o)) return o.forEach(recorrer);
    if (!o || typeof o !== 'object') return;
    const v = (o as Record<string, any>).videoRenderer;
    if (v?.videoId) {
      const texto = (x: any) => (x?.runs ?? []).map((r: any) => r.text).join('');
      filas.push([v.videoId, texto(v.ownerText), v.lengthText?.simpleText ?? '', texto(v.title)].join(' | '));
    }
    Object.values(o).forEach(recorrer);
  };
  recorrer(JSON.parse(m[1]));
  console.log('videoId | canal | duración | título');
  console.log(filas.slice(0, max).join('\n'));
}

const [, , cmd, arg] = process.argv;
if (cmd === 'buscar' && arg) await buscar(arg);
else if (cmd === 'verificar' && arg) {
  const r = await oembed(arg);
  if (!r) {
    console.error(`✗ ${arg}: no existe o no se puede incrustar`);
    process.exit(1);
  }
  console.log(`youtubeId: ${arg}\ncanal: ${r.author_name}\ntitulo: ${r.title}`);
} else if (cmd) {
  console.error('Uso: yt.ts buscar "<texto>" | yt.ts verificar <videoId>');
  process.exit(1);
}
