# Guía para cargar contenido

Cómo se investiga y se escribe una danza o un traje. Vale igual para una persona que para un asistente.

## Reglas que no se negocian

1. **Nada sin fuente.** Cada danza, cada traje y cada prenda lleva al menos una fuente con URL que se haya leído de verdad. Si un dato no aparece en una fuente, no se escribe. Si no hay fuente para una danza, queda afuera y se anota como pendiente.
2. **No se inventan IDs de video, URLs, autores ni licencias.** Todo sale de una herramienta o de una página abierta.
3. **Todo entra con `verificado: false`.** Lo pasa a `true` una persona de la Colectividad.
4. **El griego va con acentos** (monotónico) y la transliteración sigue [transliteracion.md](transliteracion.md).
5. **Textos propios, en español.** Se redacta con palabras propias a partir de las fuentes; no se traduce ni se copia literal.

## Fuentes, en orden de preferencia

1. Λύκειον των Ελληνίδων — lykeionellinidon.com
2. Θέατρο Δόρα Στράτου — grdance.org
3. Museos de folklore y colecciones digitalizadas — searchculture.gr
4. Wikipedia en griego y en inglés (mejor si el artículo cita bibliografía)
5. bailesgriegos.wordpress.com (listado por región, en español) y medios especializados (pontosnews.gr)

Una fuente que contradice a otra se resuelve a favor de la de más arriba en la lista; si la duda sigue, el dato no se escribe.

## Danzas

Archivo: `src/content/danzas/<región>/<id>.md`. El `id` es el nombre del archivo, en minúsculas y sin acentos, y **no se puede repetir entre regiones** (por eso `syrtos-chaniotikos` y no `syrtos`). Modelo: [`pentozali.md`](../src/content/danzas/creta/pentozali.md). El schema completo, con comentarios, está en `src/content.config.ts`.

- `regiones`: la primera es la principal y define la carpeta. Solo ids de las 13 regiones del sitio.
- `nombre.es`: el nombre como se lo conoce en español, sin tilde forzada. `nombre.literal` solo si una fuente da el significado.
- `resumen`: una línea, hasta 160 caracteres. Entre comillas si lleva `:`.
- `compas`, `formacion`, `estilo`, `quienes`, `agarre`, `ocasion`: **solo lo que diga una fuente**. Un campo vacío es mejor que uno supuesto.
- Cuerpo: 2 a 4 párrafos cortos. De dónde viene, cómo se baila, con qué música. Cada palabra griega va como `<span lang="el">λύρα</span>`.

### Videos

```bash
NODE_USE_ENV_PROXY=1 npx tsx scripts/herramientas/yt.ts buscar "Κότσαρι Λύκειο Ελληνίδων"
```

```bash
NODE_USE_ENV_PROXY=1 npx tsx scripts/herramientas/yt.ts verificar <videoId>
```

- Se elige, en este orden: canal oficial de Dora Stratou o de un Lykeion ton Ellinidon; después, asociaciones y grupos folklóricos identificables. Se evitan los videos solo de música, los tutoriales caseros y los clips turísticos.
- `verificar` devuelve `canal` y `titulo` exactos: se copian tal cual. Un video que no pasa `verificar` no se usa.
- Mejor una danza sin video que con un video dudoso.

(`NODE_USE_ENV_PROXY=1` solo hace falta en las sesiones en la nube.)

## Trajes

Archivo: `src/content/trajes/<región>/<id>.json`, con ids como `creta-hombre-vraka`.

```json
{
  "region": "creta",
  "nombre": { "es": "Traje cretense de hombre", "el": "Κρητική ανδρική φορεσιά", "translit": "Kritikí andrikí foresiá" },
  "genero": "hombre",
  "variante": "de fiesta",
  "resumen": "Una línea para el listado.",
  "descripcion": "Dos o tres oraciones: de dónde es, cuándo se usaba, qué lo distingue.",
  "vistas": [
    {
      "imagen": {
        "src": "../../../assets/img/creta/archivo.jpg",
        "alt": "Descripción de lo que se ve, para quien no ve la imagen.",
        "autor": "Como figura en Commons",
        "licencia": "CC BY-SA 4.0",
        "licencia_url": "https://creativecommons.org/licenses/by-sa/4.0",
        "fuente": "Wikimedia Commons",
        "url_original": "https://commons.wikimedia.org/wiki/File:Archivo.jpg"
      },
      "hotspots": []
    }
  ],
  "prendas": [
    {
      "id": "vraka",
      "termino": { "es": "Bombacha", "el": "βράκα", "translit": "vráka" },
      "descripcion": "Qué es y para qué sirve.",
      "fuentes": [{ "titulo": "…", "url": "https://…", "idioma": "el", "consultado": "2026-11-29" }]
    }
  ],
  "enlaces": [{ "etiqueta": "Ver traje en el sitio del Λύκειον των Ελληνίδων", "sitio": "lykeionellinidon.com", "url": "https://…" }],
  "fuentes": [{ "titulo": "…", "url": "https://…", "idioma": "el", "consultado": "2026-11-29" }],
  "verificado": false
}
```

- **Prendas**: de la cabeza a los pies. `termino.es` es la palabra española más cercana (o el préstamo si no hay). Cada prenda con su fuente.
- `hotspots`: un punto por prenda **que se distinga bien en la foto**; las que no se ven quedan solo en la lista. Ver «Puntos sobre la foto» más abajo.
- `vistas` puede quedar vacío si no hay imagen libre: el traje igual se publica con sus prendas y sus `enlaces`.

### Puntos sobre la foto (hotspots)

Cada punto es `{ "prenda": "<id de la prenda>", "x": 46, "y": 9 }`, en **porcentaje** del ancho y del alto de la imagen, medido desde arriba a la izquierda. El número que se ve sobre la foto es la posición de la prenda en la lista, así que conviene ordenar las prendas de la cabeza a los pies.

Para ubicarlos sin adivinar, se le superpone a la foto una grilla cada 5 %:

```bash
node scripts/herramientas/grilla.mjs src/assets/img/creta/foto.jpg /tmp/grilla.jpg
```

El punto va sobre la prenda, sin tapar la cara. Después se mira la ficha en el celular para confirmar que cada número cae donde corresponde.

### Cómo se pone

- `videos`: videos que muestran cómo se pone el traje o una prenda. Llevan `youtubeId`, `canal` y `titulo` (de `yt.ts verificar`), `muestra` (una línea en español) y, si es una sola prenda, `prenda` con su id.
- `tutoriales`: pasos numerados, **solo si hay una fuente que los describa** (un texto, o un video que alguien haya mirado de punta a punta). Cada paso es `{ "texto": "…", "imagen": {…}?, "video": { youtubeId, canal, titulo, inicio? }? }`; `inicio` es el segundo del video en que arranca el paso. Sin una fuente con los pasos, el video va en `videos` y no se inventan pasos.

### Imágenes

Solo licencias libres: dominio público, CC0, CC BY, CC BY-SA. Se buscan en Wikimedia Commons:

```bash
NODE_USE_ENV_PROXY=1 npx tsx scripts/herramientas/commons.ts buscar "Cretan costume"
```

```bash
NODE_USE_ENV_PROXY=1 npx tsx scripts/herramientas/commons.ts info "File:Nombre.jpg"
```

```bash
NODE_USE_ENV_PROXY=1 npx tsx scripts/herramientas/commons.ts descargar "File:Nombre.jpg" src/assets/img/creta/nombre.jpg
```

- `info` da autor, licencia, `licencia_url` y `url_original`: se copian tal cual. El campo `licencia` tiene que ser uno de los valores de `LICENCIAS_LIBRES` (`src/content.config.ts`).
- Lo ideal es una foto de cuerpo entero, de frente, donde se distingan las prendas. Antes de usarla hay que **mirarla** y confirmar que muestra el traje de esa región.
- Las imágenes de museos, del Lykeion o de Dora Stratou **no se descargan ni se incrustan**: van como `enlaces`.
- Commons limita los pedidos automáticos; la herramienta espera y reintenta sola.

## Antes de dar algo por cargado

```bash
npm run build
```

```bash
npm test
```

```bash
NODE_USE_ENV_PROXY=1 npm run revisar
```

`revisar` comprueba que cada video (de danzas, trajes y tutoriales) exista y que su canal y título coincidan, y que cada fuente responda.

El build además falla si algún texto en griego de las páginas quedó sin `lang="el"`, o si una imagen quedó sin `alt` o sin crédito visible. Las palabras griegas dentro de textos en español (descripciones, resúmenes) se marcan solas al mostrarse; en el cuerpo Markdown de una danza se siguen escribiendo como `<span lang="el">…</span>`.
