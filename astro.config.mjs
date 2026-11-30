import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  // Se reemplaza por el dominio definitivo cuando exista.
  site: 'https://xoroi-tis-elladas.vercel.app',
  trailingSlash: 'always',
  integrations: [react()],
});
