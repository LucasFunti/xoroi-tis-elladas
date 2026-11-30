import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Se reemplaza por el dominio definitivo cuando exista.
  site: 'https://xoroi-tis-elladas.vercel.app',
  trailingSlash: 'always',
  integrations: [react(), sitemap({ filter: (url) => !url.endsWith('/404/') })],
});
