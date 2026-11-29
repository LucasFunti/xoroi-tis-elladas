/**
 * Superpone a una foto una grilla cada 5 % (rojo cada 10 %) para ubicar los
 * puntos de las prendas.
 *
 *   node scripts/herramientas/grilla.mjs <foto> <salida.jpg>
 */
import sharp from 'sharp';
const [src, out] = process.argv.slice(2);
if (!src || !out) {
  console.error('Uso: node scripts/herramientas/grilla.mjs <foto> <salida.jpg>');
  process.exit(1);
}
const img = sharp(src); const { width: w, height: h } = await img.metadata();
const W = 800, H = Math.round(h * W / w);
let l = '';
for (let i = 0; i <= 100; i += 5) {
  const x = i * W / 100, y = i * H / 100, strong = i % 10 === 0;
  l += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${strong ? 'red' : 'yellow'}" stroke-width="${strong ? 1.2 : 0.6}" opacity="0.8"/>`;
  l += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${strong ? 'red' : 'yellow'}" stroke-width="${strong ? 1.2 : 0.6}" opacity="0.8"/>`;
  if (strong) l += `<text x="${x + 2}" y="12" font-size="12" fill="red" font-family="sans-serif">${i}</text><text x="2" y="${y - 2}" font-size="12" fill="red" font-family="sans-serif">${i}</text>`;
}
await img.resize(W, H).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${l}</svg>`) }]).jpeg().toFile(out);
console.log(out, w, h);
