# Χοροί της Ελλάδας — Mapa de la danza griega

Sitio de la Asociación La Colectividad Helénica de Buenos Aires para conocer la danza tradicional griega por región: sus danzas (χοροί) y sus trajes (φορεσιές).

Estático, sin backend: [Astro](https://astro.build) + TypeScript.

## Uso

```bash
npm install
```

```bash
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local en `http://localhost:4321` |
| `npm run build` | Chequeo de tipos, build a `dist/` y revisión del resultado: falla si hay griego sin `lang="el"` o una imagen sin `alt` o sin crédito |
| `npm test` | Tests (asignación de regiones, coherencia del contenido) |
| `npm run mapa` | Regenera `src/data/mapa.json` desde los datos de Eurostat |
| `npm run revisar` | Comprueba contra internet que cada video exista y coincida, y que cada fuente responda |

## Dónde está cada cosa

- `src/content/regiones/*.json` — una ficha por región. El schema está en `src/content.config.ts`.
- `src/content/danzas/<región>/<id>.md` — una danza por archivo: datos en el encabezado, descripción en el cuerpo.
- `src/content/trajes/<región>/<id>.json` — un traje por archivo, con sus prendas, puntos sobre la foto y videos.
- `src/lib/glosario.ts` — arma el glosario (`/glosario/`) con todos los términos griegos del contenido publicado.
- `docs/guia-contenido.md` — cómo se investiga y se carga una danza o un traje.
- `scripts/regiones-map.ts` — qué provincia pertenece a qué región de danza.
- `scripts/build-map.ts` — genera el mapa SVG.
- `src/data/etiquetas.ts` — posición de los nombres sobre el mapa.
- `docs/plan.md` — decisiones, fases y modelo de datos.
- `docs/transliteracion.md` — criterio para transliterar el griego.

## Reglas del contenido

- Todo término griego va con acentos y dentro de un elemento con `lang="el"` (componente `Gr`).
- El griego siempre visible junto al español, nunca detrás de un hover.
- Ningún dato sin fuente; ninguna imagen sin autor, licencia y URL original.
- El contenido nuevo entra con `verificado: false`: se ve en local y en los previews con la etiqueta «En revisión», y no se publica en producción hasta pasarlo a `true`.
- De los videos se guarda solo el ID de YouTube, el canal y el título.

## Créditos

Límites administrativos del mapa: © EuroGeographics, vía Eurostat/GISCO (NUTS 2021).
