// Formulario → WhatsApp, menú del celular y botón flotante.
(() => {
  const menu = document.getElementById('menu');
  const boton = document.getElementById('menuBtn');
  const abrir = (si) => { menu.classList.toggle('abierto', si); boton.setAttribute('aria-expanded', si); };
  boton.addEventListener('click', () => abrir(!menu.classList.contains('abierto')));
  menu.addEventListener('click', (e) => e.target.closest('a') && abrir(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrir(false); boton.focus(); }
  });

  document.getElementById('contactForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const d = new FormData(this);
    let texto = `Hola TG Systems! Soy ${d.get('nombre')}`;
    if (d.get('empresa')) texto += ` de ${d.get('empresa')}`;
    texto += `. Tel: ${d.get('telefono')}. Tipo de consulta: ${d.get('tipo')}. Mensaje: ${d.get('mensaje')}`;
    window.open('https://wa.me/5491167938739?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });

  // "Reparar mi PC" y similares dejan elegido el tipo de consulta
  document.querySelectorAll('[data-tipo]').forEach((a) =>
    a.addEventListener('click', () => { document.getElementById('tipo').value = a.dataset.tipo; }));

  // El botón flotante se esconde en el inicio y en contacto, donde ya hay uno a la vista
  const flota = document.getElementById('flota');
  const tapan = new Set();
  const ver = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? tapan.add(e.target) : tapan.delete(e.target)));
    flota.classList.toggle('oculto', tapan.size > 0);
  }, { threshold: 0.15 });
  ver.observe(document.getElementById('inicio'));
  ver.observe(document.getElementById('contacto'));

  document.getElementById('anio').textContent = new Date().getFullYear();
})();
