# TG Systems — sitio web

Landing page de TG Systems (soporte informático para empresas, Zona Norte).

- Página estática: `index.html` y `404.html`. Sin build step ni dependencias.
- Publicada con GitHub Pages en `tgsystems.net.ar`, vía Cloudflare (ver `CNAME`).

## Archivos

| Archivo | Qué tiene |
|---|---|
| `index.html` | Todo el texto, por bloque (`<!-- SERVICIOS -->`, `<!-- EQUIPO -->`, etc.) |
| `assets/styles.css` | Estilos. Los colores están arriba de todo, en `:root` |
| `assets/scenes.js` | Las ilustraciones, dibujadas en código: la cuadra, la oficina y la notebook |
| `assets/taller.js` y `taller.css` | La escena animada del equipo, en píxeles |
| `assets/site.js` | Tema, menú, formulario → WhatsApp y botón flotante |
| `assets/fonts/` | Archivo (licencia OFL), servida desde el propio sitio |

## Ilustraciones

- La cuadra: cada edificio se enciende al pasarle el mouse o al tocarlo. El auto solo recorre las calles.
- La oficina: cada parte está unida a su texto por `data-parte` y `data-servicio`.
- La notebook se desarma a medida que bajás.
- Las animaciones respetan `prefers-reduced-motion`. Los textos de los globos son ejemplos, no clientes reales.

## Tema claro y oscuro

Arranca con la preferencia del dispositivo. Lo que la persona elige en el menú queda guardado en su navegador.

## Reglas de texto y diseño

Están en `CLAUDE.md`.

## Pendiente

- Email con dominio propio. Hasta que funcione, la página muestra WhatsApp, formulario e Instagram.

## Publicar cambios

Cualquier push a la rama principal se refleja automáticamente en `tgsystems.net.ar` vía GitHub Pages.
