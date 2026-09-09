# TG Systems — sitio web

Landing page de TG Systems (IT para empresas + reparación de PCs/notebooks, Zona Norte).

- Página estática de una sola vista (`index.html`) + página 404 (`404.html`).
- Sin build step: usa Tailwind CSS vía CDN, no requiere `npm install` ni proceso de compilación.
- Publicada con GitHub Pages, dominio propio (`tgsystems.net.ar`) apuntado vía Cloudflare (ver `CNAME`).

## Editar contenido

Todo el contenido vive en `index.html`. Las secciones están comentadas por bloque (`<!-- HERO -->`, `<!-- PRECIOS -->`, etc.).

Pendiente de definir/ajustar antes de publicar (ver comentarios en el código y el cuestionario del proyecto):
- Precios: son valores de referencia de mercado, no precios propios definitivos.
- Cuenta de Instagram `@tgsystems`: crearla antes de linkearla desde el sitio.
- Logo / identidad visual propia (hoy usa un ícono de texto "TG" como placeholder).

## Publicar cambios

Cualquier push a la rama principal se refleja automáticamente en `tgsystems.net.ar` vía GitHub Pages.
