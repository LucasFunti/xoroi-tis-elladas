/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Usa la configuración de Astro para poder renderizar componentes .astro en los tests.
export default getViteConfig({});
