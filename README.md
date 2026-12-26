# TG Systems — sitio web

Landing page de TG Systems (soporte informático para empresas: presencial en CABA y GBA, remoto en todo el país).

- Página estática: `index.html` y `404.html`. Sin build step ni dependencias.
- Publicada con GitHub Pages en `tgsystems.net.ar`, vía Cloudflare (ver `CNAME`).

## Archivos

| Archivo | Qué tiene |
|---|---|
| `index.html` | Todo el texto, por bloque (`<!-- SERVICIOS -->`, `<!-- EQUIPO -->`, etc.) |
| `assets/styles.css` | Estilos. Los colores están arriba de todo, en `:root` |
| `assets/scenes.js` | Las ilustraciones, dibujadas en código: la cuadra, la notebook y la cobertura |
| `assets/taller.js` y `taller.css` | La escena animada de Servicios, en píxeles: el equipo trabajando en el taller |
| `assets/site.js` | Tema, menú, formulario → WhatsApp y botón flotante |
| `assets/fonts/` | Archivo (licencia OFL), servida desde el propio sitio |

## Ilustraciones

- La cuadra: cada edificio se enciende al pasarle el mouse o al tocarlo. El auto solo recorre las calles.
- El taller: al señalar o tocar a una persona, o su nombre, aparece quién es y qué está haciendo.
- La notebook se desarma a medida que bajás.
- Las animaciones respetan `prefers-reduced-motion`. Los textos de los globos son ejemplos, no clientes reales.

## Tema claro y oscuro

Arranca con la preferencia del dispositivo. Lo que la persona elige en el menú queda guardado en su navegador.

## Reglas de texto y diseño

Están en `CLAUDE.md`.

## Pendiente

- **Email.** La página muestra `contacto@tgsystems.net.ar`, que es provisorio: hay que crear la casilla y probar que reciba antes de publicar. Si se elige otro nombre, cambiarlo en `index.html` (contacto y pie).
- **Foto de Taiel.** En la sección Equipo hay una silueta provisoria en su lugar. Guardar la foto como `assets/taiel.jpg` (vertical, 800 × 1000) y seguir el comentario que está en ese bloque de `index.html`.

## Publicar cambios

Cualquier push a la rama principal se refleja automáticamente en `tgsystems.net.ar` vía GitHub Pages.
