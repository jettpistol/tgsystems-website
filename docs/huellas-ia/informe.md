# Huellas de página hecha con IA

Revisión del 26 de diciembre de 2026 sobre la rama de rediseño (`3c5558b`). Antes: 12 huellas. Después: 0.

Cero significa que el revisor no encuentra los patrones de su lista. No prueba quién hizo la página, y nadie puede probarlo.

## Qué dice la investigación

La red de esta sesión no dejó abrir las páginas: los datos salen de lo que el buscador devolvió de cada una. Conviene leer el original antes de citarlos.

**Con medición**

- [Slop Patterns](https://sloppatterns.com/research/the-same-page): 4.725 páginas de lanzamiento. El 47 % de las de 2026 tiene al menos una de seis huellas, contra menos del 1 % en 2016. Entre ellas, tres tarjetas iguales, un rotulito en mayúsculas sobre los títulos, un punto que late y un título con degradado.
- Adrian Krebs, unas 1.590 páginas ([resumen](https://www.developersdigest.tech/blog/ai-design-slop-and-how-to-spot-it)): el 22 % junta cuatro huellas o más.
- [Russell y otros, ACL 2025](https://aclanthology.org/2025.acl-long.267/): cinco personas que usan IA seguido para escribir se equivocaron, por mayoría, en 1 de 300 textos. Quienes no la usan aciertan casi por azar. Es en inglés y con artículos, no con páginas web.

**Opinión de profesionales**

- [Utsubo](https://www.utsubo.com/blog/built-with-ai-trust-signals-2026): el daño aparece cuando se juntan tres o cuatro huellas. Suma la falta de pruebas reales y las ilustraciones de aspecto sintético.
- [LLM UI Smells](https://jamilxt.com/blog/llm-ui-smells-audit-ai-generated-frontend) y [AI slop websites](https://ainativeoperators.ai/blog/ai-slop-websites): cajas iguales, el mismo aire en todas las secciones, números decorativos. Avisan que prohibir un estilo suele traer otro igual de repetido.
- [Wikipedia](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing), [11 señales](https://luisorlandolencarpio.substack.com/p/11-senales-de-que-chatgpt-escribio) y [Quartz](https://es.qz.com/palabras-frases-delatan-texto-de-ia): enumeraciones de a tres, "no es X, es Y", remates y frases que sirven para cualquier empresa.

## Qué se encontró y qué se cambió

Las reglas marcadas con * son criterio propio a partir de esas fuentes, no una huella que ellas midan.

| Huella | Dónde | Cambio |
|---|---|---|
| Filas de tarjetas iguales | Para quién y Equipo | Renglones con el texto a la vista. En Equipo, la escena del taller |
| Pasos con números en círculos | Cómo trabajamos | Una lista numerada común |
| El mismo aire en todas las secciones | 8 de 9 secciones | Cada una según lo que contiene |
| Título de fórmula * | "El área de sistemas que tu oficina no tiene" | "Soporte informático para oficinas de Zona Norte" |
| Título que cuenta la lista * | "Tres cosas que tienen que funcionar todos los días" | "Qué hacemos" |
| Título en espejo * | "Primero el presupuesto, después el arreglo" | "Cómo trabajamos" |
| Pregunta retórica de cierre * | "¿Algo no anda en la oficina?" | "Contanos qué pasa en la oficina" |
| Frases tranquilizadoras de molde * | "en palabras simples", "vos decidís", "también es para vos" | Salen |
| Cosas que esperan o hablan * | "Los vencimientos no esperan…" | Se dice qué hacemos y cuándo |
| Oraciones sin verbo * | "Los archivos compartidos, en un solo lugar" | Oraciones completas |
| Enumeraciones de a tres | 15 en la página | Quedan 4 o menos |
| Oferta repetida * | "visita sin cargo", 3 veces | Una vez en el botón. Se explica en los pasos y en las preguntas |

A ojo se corrigieron también los globos del inicio ("Accesos bajo control"), la imagen para compartir, los comentarios decorativos del código y un desborde de 2 px en celulares.

**No tenía:** degradados, Inter, inicio centrado, vidrio esmerilado, rotulitos sobre los títulos, emojis, letra monoespaciada ni texto de relleno.

## Qué queda, y solo se arregla con material real

1. **Fotos.** Todo lo visual es dibujo. Una foto real de los tres, o de una mesa de trabajo, vale más que cualquier cambio de estilo.
2. **Pruebas.** No hay trabajos ni reseñas para mostrar. No se inventan: se suman cuando existan.
3. **La voz.** Taiel tiene que leer los textos en voz alta y cambiar lo que no diría.

## Cómo aplicarlo

Desde la rama de rediseño, con esta rama ya bajada:

```bash
git show origin/claude/sleepy-einstein-qqoche:docs/huellas-ia/cambios.patch | git apply --index
```

El parche ya incluye la escena del taller. Después, para volver a revisar (hace falta Node con Playwright):

```bash
node docs/huellas-ia/escanear.js .
```
