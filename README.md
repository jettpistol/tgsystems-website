# TG Systems — sitio web

Landing page de TG Systems (soporte IT para oficinas y pymes + reparación de PCs/notebooks, Zona Norte).

- Página estática: `index.html` y `404.html`. Sin build step ni dependencias.
- Publicada con GitHub Pages en `tgsystems.net.ar`, vía Cloudflare (ver `CNAME`).

## Archivos

| Archivo | Qué tiene |
|---|---|
| `index.html` | Todo el texto, por bloque (`<!-- EMPRESAS -->`, `<!-- PRECIOS -->`, etc.) |
| `assets/styles.css` | Estilos. Los colores están arriba de todo, en `:root` |
| `assets/scenes.js` | Las tres ilustraciones, dibujadas en código: la cuadra, la oficina y la notebook |
| `assets/site.js` | Menú, formulario → WhatsApp y botón flotante |
| `assets/fonts/` | Archivo y JetBrains Mono (licencia OFL), servidas desde el propio sitio |

## Ilustraciones

- La cuadra del inicio se dibuja de noche entre las 19 y las 7 (hora de Buenos Aires). Para probarlo: `?hora=22`.
- La animación se frena fuera de pantalla y con el botón "Pausar animación". Con `prefers-reduced-motion` queda una imagen fija.
- Los textos de los globos de la cuadra son ejemplos, no clientes reales.

## Reglas

- No publicar una dirección particular: solo la zona de cobertura.
- No publicar clientes, cifras ni certificaciones que no podamos probar. MS-102 y SC-300 son de Taiel, no de la empresa.

## Pendiente

- Precios: son valores de referencia de mercado, no precios propios definitivos.
- Instagram `@tgsystems`: confirmar que la cuenta es nuestra (está linkeada en el pie y en el JSON-LD).
- Correo con dominio propio, en lugar del Gmail personal.

## Publicar cambios

Cualquier push a la rama principal se refleja automáticamente en `tgsystems.net.ar` vía GitHub Pages.
