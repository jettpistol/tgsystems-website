// Tema claro/oscuro, formulario → WhatsApp, menú del celular y botón flotante.
(() => {
  const raiz = document.documentElement;
  const temas = [...document.querySelectorAll('[data-tema]')];
  const marcar = () => {
    const actual = raiz.classList.contains('noche') ? 'oscuro' : 'claro';
    temas.forEach((b) => b.setAttribute('aria-pressed', b.dataset.tema === actual));
    document.querySelector('meta[name="theme-color"]').content = actual === 'oscuro' ? '#0f1d2e' : '#f6f9fb';
  };
  temas.forEach((b) => b.addEventListener('click', () => {
    raiz.classList.toggle('noche', b.dataset.tema === 'oscuro');
    try { localStorage.setItem('tema', b.dataset.tema); } catch {}
    marcar();
    document.dispatchEvent(new Event('tema'));
  }));
  marcar();

  // Fichas (para quién y equipo): con mouse se abren solos; al tocar, se abre uno por vez
  const fichas = [...document.querySelectorAll('.fichas button')];
  fichas.forEach((b) => b.addEventListener('click', () => {
    const abrir = b.getAttribute('aria-expanded') !== 'true';
    fichas.forEach((f) => f.setAttribute('aria-expanded', f === b && abrir));
  }));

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
    const cantidad = d.get('cantidad') ? ` Computadoras: ${d.get('cantidad')}.` : '';
    const texto = `Hola, TG Systems. Soy ${d.get('nombre')}, de ${d.get('empresa')}, en ${d.get('localidad')}.${cantidad} ${d.get('mensaje')}`;
    window.open('https://wa.me/5491167938739?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });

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
