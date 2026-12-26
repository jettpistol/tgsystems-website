# El taller: escena animada del equipo

Taiel, Nico y Juako trabajan y caminan en un taller en píxeles. Está hecho en `<canvas>`, sin librerías ni imágenes.
Vive en esta carpeta para que la sesión de diseño decida cómo sumarlo: **todavía no está en el sitio**.

Para verlo, abrí `index.html` de esta carpeta en el navegador.

## Cómo sumarlo a la página

1. Copiar `taller.js` y `taller.css` a `assets/` y enlazarlos (`defer` en el script).
2. En la sección Equipo, reemplazar las fichas por el bloque marcado en `index.html` entre `taller: desde acá` y `taller: hasta acá`. Tiene que ocupar todo el ancho: va en su propio `.ancho`, fuera de la grilla `.quien` de dos columnas.
3. Ponerle a la sección la clase `seccion-taller`, que le da el fondo oscuro.

Los estilos cuelgan de `.taller` y tienen colores propios, así que se ve igual en tema claro y oscuro.

## Antes de publicarlo

- Es una ilustración, no una foto de un local. Conviene sumar una línea que lo diga debajo de la escena.
- Taiel ajusta un punto de acceso Wi-Fi, y las redes no están entre los servicios del sitio.
- Cada persona aprueba su texto y su personaje.

## Cómo está hecho

- **Objetos:** cada uno es un conjunto de cajas 3D con nombre (`objeto`, `caja`). Cada píxel guarda su profundidad, así que qué tapa a qué sale de la geometría.
- **Cosas que se mueven:** `donde` dice si están en un puesto, en manos de alguien o afuera. Nada aparece solo.
- **Tareas:** están en `GENTE` (agenda de cada uno) y `PUESTOS` (dónde se para).
- **Caminatas:** `planear` calcula el recorrido entero antes de salir, sin cruzarse con los demás.

## Revisión

Hace falta Node con Playwright. Correr después de cualquier cambio en `taller.js`:

```bash
node docs/taller/revision/revisar.js
```

```bash
SEM=222 node docs/taller/revision/revisar.js
```

```bash
node docs/taller/revision/fotos.js /tmp/ronda1
```

- `revisar.js` busca objetos encimados o flotando, partes del cuerpo que faltan, personas mal tapadas, choques, esperas largas y cosas que se mueven solas. `SEM` cambia los horarios: conviene probar varios.
- `fotos.js` es para mirar. El revisor no juzga si algo queda feo.
- `fallas.js` prueba al revisor: rompe la escena de 14 maneras y tiene que decir `CAUGHT` en todas. Si aparece una falla que el revisor no vio, sumar la revisión y su falla.
