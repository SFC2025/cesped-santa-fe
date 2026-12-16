# Césped Santa Fe — Césped Santa Fe

Landing page estática para presentar el servicio de colocación profesional de césped brasilero en Santa Fe, Argentina, mostrar cinco trabajos reales y facilitar las consultas por WhatsApp e Instagram.

## Objetivos y tecnologías

- Presentar el negocio con una identidad visual inspirada en la referencia suministrada.
- Generar consultas con accesos directos a WhatsApp y al Instagram oficial.
- Mantener una experiencia mobile-first, accesible y visualmente cuidada.
- HTML5 semántico, CSS3 moderno y JavaScript Vanilla (ES6+). No requiere backend, Node.js, librerías ni compilación.

## Características

- Header fijo, navegación responsive y menú hamburguesa.
- Hero panorámico con encuadres adaptativos y tipografía Manrope.
- Bento grid de servicios, galería de cinco trabajos con lightbox nativo, navegación por teclado y controles móviles.
- Acordeones HTML accesibles, animaciones progresivas y soporte de movimiento reducido.
- SEO local, metadatos Open Graph, favicon propio, imágenes WebP, carga diferida y tamaños reservados.
- Enlaces de contacto centralizados en JavaScript; enlaces HTML como respaldo si se desactiva JS.

## Estructura

```
cesped-santa-fe/
├── index.html
├── style.css
├── script.js
├── .gitignore
├── README.md
└── assets/
    ├── images/
    │   ├── hero.webp
    │   ├── hero-mobile.webp
    │   ├── footer.webp
    │   ├── cesped-detalle.webp
    │   ├── trabajo-01.webp
    │   ├── trabajo-01-preview.webp
    │   ├── trabajo-02.webp
    │   ├── trabajo-02-preview.webp
    │   ├── trabajo-03.webp
    │   ├── trabajo-03-preview.webp
    │   ├── trabajo-04.webp
    │   ├── trabajo-04-preview.webp
    │   ├── trabajo-05.webp
    │   └── trabajo-05-preview.webp
    └── icons/
        └── favicon.svg
```

## Ejecutar localmente

1. Descomprimí el ZIP.
2. Abrí la carpeta `cesped-santa-fe` en Visual Studio Code.
3. Instalá la extensión **Live Server** si todavía no la tenés.
4. Abrí `index.html` y seleccioná **Open with Live Server** (o **Go Live**).
5. La web se abrirá en el navegador. No es necesario instalar npm ni ejecutar un build.

También podés abrir `index.html` directamente, pero Live Server es recomendable para probar rutas, recursos y modificaciones.

## Modificar fotografías

Todas las imágenes están en `assets/images/`. Se incluyen las imágenes originales de trabajos reales sin reencuadre ni alteraciones de archivo, junto con versiones de previsualización reducidas proporcionalmente (máximo 900 px) para mejorar el peso de la galería. El lightbox abre siempre el original.

| Archivo original                              | Archivo en el proyecto |
| --------------------------------------------- | ---------------------- |
| hero.webp                                     | hero.webp              |
| Hierba verde con gotas de rocío - Footer.webp | footer.webp            |
| Trabajos reales 1.webp                        | trabajo-01.webp        |
| Trabajos reales 2.webp                        | trabajo-02.webp        |
| Trabajos reales 3.webp                        | trabajo-03.webp        |
| Trabajos reales 4.webp                        | trabajo-04.webp        |
| Trabajos reales 5.webp                        | trabajo-05.webp        |

`hero-mobile.webp` es una versión reducida del hero de 1100 px de ancho; `cesped-detalle.webp` se recortó del césped en primer plano del hero ilustrativo. Esta última se usa únicamente para ambientar los beneficios y el proceso, nunca como prueba de un trabajo real. Los cinco trabajos de la galería conservan sus imágenes originales sin filtros ni retoques.

Para reemplazar una foto:

1. Exportá la nueva foto en WebP con el mismo nombre.
2. Generá una versión proporcional de hasta 900 × 900 px con el sufijo `-preview.webp`.
3. Actualizá el texto `alt`, el título de la tarjeta y, si cambian, las dimensiones intrínsecas en `index.html`. El archivo original se usa al abrir la galería.
4. Si cambiás el hero, actualizá sus dos versiones, sus dimensiones en HTML y el encuadre mediante `object-position` en CSS. Si cambiás el detalle de césped, verificá su aspecto en hero, servicios y proceso.

## Cambiar los datos de contacto

Abrí `script.js`. Editá el objeto `CONTACT` al comienzo:

```js
const CONTACT = Object.freeze({
  whatsappNumber: "5493425439767",
  whatsappMessage:
    "¡Hola! Vi su página web y me gustaría solicitar un presupuesto para la colocación de césped brasilero.",
  instagramUrl: "https://www.instagram.com/cespedsantafe/",
});
```

El número se escribe con el código de país y área, sin el signo + ni espacios.
El script actualiza todos los enlaces automáticamente. Cambiá también las URL base de respaldo en `index.html` con **Buscar y reemplazar** si llegan a cambiar los datos; así funcionarán incluso sin JavaScript.

## Colores y tipografía

Editá las variables de `:root` al comienzo de `style.css`, por ejemplo `--color-primary`, `--color-accent` y `--color-background`. Manrope se carga desde Google Fonts con una conexión anticipada y `display=swap`. Si Google Fonts no puede cargarse, el navegador utiliza una familia sans-serif de respaldo. No hay dependencias de ejecución externas para las funcionalidades.

## Publicar en GitHub Pages

1. Creá un repositorio en GitHub.
2. Subí el contenido de la carpeta del proyecto a la raíz del repositorio (junto con `index.html`).
3. Entrá en **Settings → Pages**.
4. En Source, seleccioná **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
5. Guardá y esperá a que GitHub muestre la URL. Todas las rutas de recursos son relativas.

## Publicar en Vercel

1. Creá un proyecto en Vercel e importá el repositorio de GitHub.
2. Elegí el preset **Other** (sitio estático).
3. No configures comandos de build ni instalación; usá la raíz que contiene `index.html`.
4. Seleccioná **Deploy**. Si utilizás un dominio propio, configurá sus DNS en Vercel.

## Antes de publicar

- Confirmá con el negocio el nombre comercial, la cobertura geográfica y las respuestas de preguntas frecuentes.
- Revisá los enlaces de Instagram y WhatsApp desde un celular real.
- Cuando exista una URL pública definitiva, agregá al `head` una etiqueta canonical y `og:url` con esa URL; reemplazá `og:image` por la URL absoluta del hero para que la vista previa funcione al compartir.
- Probá el menú, los acordeones y la ampliación de las fotos. No se incluyen testimonios, plazos, precios ni garantías no confirmados.
- Medí Lighthouse en la versión publicada, usando las condiciones reales de red y dispositivo. No se garantiza un puntaje sin medirlo.

## Créditos

Desarrollo web: **Santiago Cossu**.
Fotografías de trabajos: aportadas por el negocio. Hero, fondo de footer y detalle: recursos ilustrativos suministrados para el diseño.
