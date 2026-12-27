# Reglas para escribir y diseñar la web de TG Systems

- **"Email" o "mail", nunca "correo".** En toda la web, y también en los documentos.
- **Títulos sin punto final** y sin frases de molde que servirían para cualquier empresa.
- **Sin explicaciones de más.** Si un botón, un ícono o el propio diseño ya lo dice, no se escribe.
- **Sin tipografía monoespaciada ni itálicas decorativas.** Las aclaraciones van más chicas y más suaves que el texto principal.
- **Solo empresas, estudios, instituciones (escuelas, consultorios) y profesionales.** Nada para particulares.
- **Sin precios.**
- **Cobertura:** presencial en toda CABA y GBA, remoto en toda la Argentina. No se nombra ni se destaca una zona o localidad sobre otra.
- **Tono neutro en toda la web.** No se le habla al lector de "vos", "tú" ni "usted", tampoco en botones y formularios: "Enviamos el presupuesto", no "Te mandamos el presupuesto".
- **"Para quién" muestra qué implementamos en cada rubro.** Se nombra el tipo de sistema (LMS, POS, CRM, historia clínica electrónica) y qué mejora desde el primer día. No depende de que algo se rompa, no da por hecho que ya tienen computadoras y no usa frases que diría cualquier técnico.
- **Solo sistemas que TG Systems implementa.** Para estudios jurídicos no se ofrece software de gestión de expedientes. Ante la duda, se le pregunta a Taiel.
- **Sin nombrar un software o un rubro muy puntual** (por ejemplo, WMS) fuera de "Para quién", si eso achica a quién le hablamos.
- **Sin dirección particular.**
- **Sin clientes, cifras ni certificaciones que no podamos probar.** MS-102 y SC-300 son cursos que hizo Taiel, sin examen: no se escriben como certificaciones, ni de él ni de la empresa.
- **Todo lo que aparece al pasar el mouse también tiene que andar al tocar.** Con mouse, el clic no deja nada abierto ni fijo.

## Publicación

- **Los cambios terminados se suben directo a `main`**, sin pull request. `main` es lo que se ve en tgsystems.net.ar.
- **Al cambiar un archivo `.css` o `.js`, subir el número `?v=` en `index.html` y `404.html`.** Si no, quien ya visitó la web ve la página nueva con los estilos y dibujos viejos guardados en su navegador.
