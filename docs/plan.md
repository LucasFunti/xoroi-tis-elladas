# Plan del proyecto

Sitio estático en español para que la comunidad griega en Argentina conozca la danza tradicional: de dónde viene cada danza, cómo es, qué traje se usa y cómo se usa. Objetivo central: **fomentar el idioma griego** — todo nombre de región, danza o prenda aparece también en griego, siempre visible.

## Decisiones tomadas (Fase 0)

- **Astro + TypeScript**, contenido en *content collections* con schema Zod.
- **El mapa no usa JavaScript**: es un SVG inline donde cada región es un `<a>`. React se usa solo en los puntos de los trajes (`HotspotsIsla.tsx`), que se cargan cuando la foto entra en pantalla; sin JavaScript cada punto es un enlace a su prenda en la lista.
- **Pestañas como rutas reales** (`/region/creta/` y `/region/creta/trajes/`), no como estado en el cliente.
- **Mapa completo siempre visible**, también en el celular. Debajo va la lista de regiones en español y griego, que hace de leyenda.
- **Asia Menor** abarca solo las zonas con tradición de danza griega: la costa egea (Esmirna, Aivalí) y Capadocia. Constantinopla y Tracia Oriental quedan fuera por ahora.
- **Contenido sin verificar** (`verificado: false`): visible en los previews con la etiqueta «en revisión», oculto en producción.
- **Identidad**: paleta y emblema de la Colectividad Helénica de Buenos Aires.
- **Imágenes**: no hay fotos propias por ahora. Se usan las de licencia libre que se consigan; un traje sin imagen libre muestra la lista de prendas y un enlace externo, sin hotspots.
- **Transliteración**: ver [transliteracion.md](transliteracion.md).

## Cómo se genera el mapa

`npm run mapa` ejecuta `scripts/build-map.ts`, que:

1. Descarga (y cachea en `scripts/.cache/`) las unidades NUTS-3 y los contornos de países de Eurostat/GISCO, escala 1:3M.
2. Asigna cada polígono a una región de danza según `scripts/regiones-map.ts`. Las excepciones al límite administrativo están ahí, explicadas una por una (Citera → Jónicas, Trecenia → Peloponeso).
3. Arma una topología común, simplifica y disuelve por región.
4. Proyecta con `d3-geo` (cónica conforme) y escribe `src/data/mapa.json`, que se commitea.

Para cambiar qué provincia pertenece a qué región se edita `regiones-map.ts` y se vuelve a correr el script.

## Fases

0. Plan ✅
1. Scaffold y mapa con las 13 regiones ✅
2. Ficha de región y de danza: pestañas, listado, video con fachada, créditos ✅
3. Contenido piloto: Ponto, Creta y Macedonia ✅
4. Trajes interactivos: hotspots y tutoriales ✅
5. Glosario autogenerado, SEO, accesibilidad y control de créditos ✅

## Modelo de datos

El schema real está en `src/content.config.ts`: regiones y danzas ya están implementadas; trajes es lo previsto para la Fase 4.

- Una región no guarda un estado: figura como «Próximamente» mientras no tenga danzas visibles.
- Una danza es un Markdown en `src/content/danzas/<región>/<id>.md`; el cuerpo es la descripción.
- `estilo` se guarda como `sirtos` / `pidijtos` / `mixto` y se muestra como συρτός / πηδηχτός.

```ts
type Termino = { es: string; el: string; translit: string; literal?: string };
type Fuente  = { titulo: string; url: string; idioma: 'es' | 'el' | 'en'; consultado: string };

type Danza = {
  id: string; regiones: string[];
  nombre: Termino; otrosNombres?: Termino[];
  compas?: string[];
  formacion?: ('circulo-abierto' | 'circulo-cerrado' | 'pareja' | 'linea' | 'solista' | 'enfrentados')[];
  estilo?: 'συρτός' | 'πηδηχτός' | 'mixto';
  quienes?: 'hombres' | 'mujeres' | 'mixta'; agarre?: string;
  ocasion?: string[]; descripcion: string;
  videos: { youtubeId: string; canal: string; titulo: string; inicio?: number }[];
  fuentes: Fuente[]; verificado: boolean;
};

type Imagen =
  | { tipo: 'local'; src: string; alt: string; autor: string; licencia: string; licencia_url: string;
      fuente: string; url_original: string; modificaciones?: string }
  | { tipo: 'externa'; url: string; etiqueta: string; sitio: string }; // solo enlace, nunca <img>

type Traje = {
  id: string; region: string; nombre: Termino; genero: 'hombre' | 'mujer';
  variante?: string; localidad?: Termino;
  vistas: { imagen: Imagen; hotspots: { prenda: string; x: number; y: number }[] }[];
  prendas: { id: string; termino: Termino; descripcion: string; fuentes: Fuente[] }[];
  tutoriales?: { titulo: Termino; pasos: { texto: string; imagen?: Imagen; youtubeId?: string }[]; fuentes: Fuente[] }[];
  fuentes: Fuente[]; verificado: boolean;
};
```
