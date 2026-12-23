// Ilustraciones de TG Systems, dibujadas en código (SVG isométrico, sin imágenes ni librerías).
// - ciudad():  la moto sale del taller y va encendiendo oficinas (hero)
// - oficina(): la oficina con las cuatro partes que atendemos (sección Empresas)
// - notebook(): la notebook que se desarma (sección Particulares)
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const K = 0.866;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Herramientas ───────────────────────────────────────────
  const el = (tag, attrs = {}, padre) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (padre) padre.appendChild(n);
    return n;
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mezcla = (a, b, t) => {
    const x = rgb(a), y = rgb(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };

  // Un lápiz isométrico: U = píxeles por unidad, (ox, oy) = dónde cae el punto 0,0,0.
  const lapiz = (U, ox, oy, noche = false) => {
    const P = (x, y, z = 0) => [ox + (x - y) * K * U, oy + (x + y) * 0.5 * U - z * U];
    const tono = (c) => (noche ? mezcla(c, '#0c2440', 0.62) : c);
    const VIDRIO = noche ? '#23405f' : '#6f8aa5', VIDRIO_SOMBRA = noche ? '#1b3551' : '#56718c';
    const pts = (a) => a.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join(' ');
    const poli = (g, a, fill, extra = {}) => el('polygon', { points: pts(a), fill, ...extra }, g);
    const plano = (g, x, y, w, d, z, c) =>
      poli(g, [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], tono(c));
    // Caja: techo claro, cara izquierda media, cara derecha en sombra.
    const caja = (g, x, y, z, w, d, h, c, techo) => {
      const X = x + w, Y = y + d, Z = z + h;
      poli(g, [[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], tono(c));
      poli(g, [[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], tono(mezcla(c, '#16406b', 0.3)));
      poli(g, [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], tono(techo || mezcla(c, '#ffffff', 0.35)));
    };
    // Rectángulos sobre una cara. 'y' = cara izquierda, 'x' = cara derecha.
    const cara = (g, lado, fijo, a, b, z0, z1, c, cls) =>
      poli(g, lado === 'y'
        ? [[a, fijo, z0], [b, fijo, z0], [b, fijo, z1], [a, fijo, z1]]
        : [[fijo, a, z0], [fijo, b, z0], [fijo, b, z1], [fijo, a, z1]], c, cls ? { class: cls } : {});
    const ventanas = (g, lado, fijo, a, b, n, z0, alto, pisos, paso, margen = 0.22) => {
      const ancho = (b - a) / n;
      for (let p = 0; p < pisos; p++)
        for (let i = 0; i < n; i++)
          cara(g, lado, fijo, a + i * ancho + margen / 2, a + (i + 1) * ancho - margen / 2,
            z0 + p * paso, z0 + p * paso + alto, lado === 'y' ? VIDRIO : VIDRIO_SOMBRA, 'ventana');
    };
    // Texto pintado sobre una cara.
    const cartel = (g, lado, x, y, z, txt, tam, c, ancla = 'middle') => {
      const [tx, ty] = P(x, y, z);
      const t = el('text', {
        transform: `matrix(${K} ${lado === 'y' ? 0.5 : -0.5} 0 1 ${tx} ${ty})`,
        'font-size': tam * U, fill: c, 'text-anchor': ancla, class: 'cartel',
      }, g);
      t.textContent = txt;
    };
    const arbol = (g, x, y, c, r = 0.62) => {
      caja(g, x - 0.06, y - 0.06, 0, 0.12, 0.12, 0.9, '#7a6250');
      const copa = [[0, 0, 1.45, 1], [-0.3, 0.28, 1.2, 0.72], [0.34, -0.1, 1.2, 0.7]];
      copa.forEach(([dx, dy, z, k], i) => {
        const [cx, cy] = P(x + dx, y + dy, z);
        el('ellipse', { cx, cy, rx: r * k * U, ry: r * k * U * 0.82, fill: tono(i ? mezcla(c, '#16406b', 0.12 * i) : c) }, g);
      });
      const [hx, hy] = P(x - 0.16, y, 1.62);
      el('ellipse', { cx: hx, cy: hy, rx: r * 0.5 * U, ry: r * 0.32 * U, fill: tono(mezcla(c, '#ffffff', 0.28)) }, g);
    };
    return { P, tono, poli, plano, caja, cara, ventanas, cartel, arbol, U, VIDRIO };
  };

  // ── Hero: la cuadra ────────────────────────────────────────
  function ciudad(caja0) {
    const noche = document.documentElement.classList.contains('noche');
    const svg = el('svg', { viewBox: '0 0 860 676', 'aria-hidden': 'true' }, caja0);
    const L = lapiz(30, 378, 178, noche);
    const { P, tono, poli, plano, caja, cara, ventanas, cartel, arbol } = L;
    const JACARANDA = '#9a86d1', VERDE = '#6fa287';

    // Base: vereda, río y asfalto
    const suelo = el('g', {}, svg);
    caja(suelo, 16.4, 0, -0.7, 1.9, 12, 0.35, '#c4a67c', '#d3b88f'); // el río, color de león
    [[16.8, 2, 2.2], [17.4, 5.4, 1.6], [16.9, 8.8, 2]].forEach(([x, y, l]) =>
      poli(suelo, [[x, y, -0.35], [x + 0.08, y, -0.35], [x + 0.08, y + l, -0.35], [x, y + l, -0.35]], tono('#e5d1b0')));
    caja(suelo, 0, 0, -0.7, 16.4, 12, 0.7, '#a9bccd', '#eef3f7');
    plano(suelo, 0, 5, 16.4, 1.8, 0, '#a5b6c6');
    plano(suelo, 7, 0, 1.8, 12, 0, '#a5b6c6');
    for (let x = 0.4; x < 16; x += 1.1) if (x < 6.4 || x > 9) plano(suelo, x, 5.87, 0.55, 0.07, 0, '#e8eef3');
    for (let y = 0.4; y < 11.8; y += 1.1) if (y < 4.4 || y > 7) plano(suelo, 7.87, y, 0.07, 0.55, 0, '#e8eef3');
    for (let i = 0; i < 5; i++) {
      plano(suelo, 6.45, 5.12 + i * 0.35, 0.42, 0.18, 0, '#f6f9fb');
      plano(suelo, 8.95, 5.12 + i * 0.35, 0.42, 0.18, 0, '#f6f9fb');
    }
    [[0.5, 0.5, 6, 4], [9.4, 0.5, 6.4, 4], [0.5, 7.4, 5.9, 4], [9.4, 7.4, 6.4, 4]].forEach(([x, y, w, d]) =>
      plano(suelo, x, y, w, d, 0, '#dde7ee'));
    plano(suelo, 13.5, 7.7, 2.1, 3.4, 0, '#b5d0bf');

    const cosas = [];
    const cosa = (prof, dibujar, cls) => {
      const g = el('g', cls ? { class: cls } : {});
      dibujar(g);
      cosas.push({ prof, g });
      return g;
    };
    const luz = noche ? '#ffd36b' : '#ffc94f';

    // Edificio de atrás
    cosa(3, (g) => {
      caja(g, 0.8, 0.8, 0, 2.2, 2, 5.6, '#cfd9e2');
      ventanas(g, 'y', 2.8, 0.9, 2.9, 3, 0.6, 0.55, 6, 0.83);
      ventanas(g, 'x', 3, 0.9, 2.7, 3, 0.6, 0.55, 6, 0.83);
      caja(g, 1.3, 1.2, 5.6, 0.8, 0.8, 0.7, '#c9785a');
    });
    // Estudio contable
    const contable = cosa(7.4, (g) => {
      caja(g, 3.4, 1.6, 0, 3, 2.8, 3.9, '#f3f6f8');
      ventanas(g, 'y', 4.4, 3.5, 6.3, 4, 1.35, 0.6, 3, 0.86);
      ventanas(g, 'x', 6.4, 1.7, 4.3, 3, 0.45, 0.6, 4, 0.87);
      cara(g, 'y', 4.4, 3.5, 6.3, 0.72, 1.18, tono('#235488'));
      cartel(g, 'y', 4.9, 4.4, 0.83, 'CONTADORES', 0.36, '#ffffff');
      cara(g, 'y', 4.4, 3.6, 5.1, 0, 0.62, L.VIDRIO, 'ventana');
      cara(g, 'y', 4.4, 5.3, 6.1, 0, 0.62, tono('#16406b'));
      caja(g, 4, 2.2, 3.9, 0.9, 0.7, 0.4, '#b9c8d5');
    }, 'edificio');
    // Inmobiliaria
    const inmo = cosa(13.6, (g) => {
      caja(g, 9.7, 1.5, 0, 2.7, 2.9, 1.9, '#d98f6c');
      cara(g, 'y', 4.4, 9.85, 11.4, 0.12, 1.12, L.VIDRIO, 'ventana');
      cara(g, 'y', 4.4, 11.55, 12.2, 0, 1.12, tono('#6b3f2c'));
      ventanas(g, 'x', 12.4, 1.7, 4.2, 3, 0.4, 0.7, 1, 1);
      cara(g, 'y', 4.4, 9.7, 12.4, 1.24, 1.74, tono('#ffffff'));
      cartel(g, 'y', 11.05, 4.4, 1.37, 'INMOBILIARIA', 0.31, tono('#8c4a30'));
    }, 'edificio');
    // Casa
    const casa = cosa(16.8, (g) => {
      const [x, y, w, d, h] = [13.2, 1.6, 2.3, 2.4, 1.3];
      caja(g, x, y, 0, w, d, h, '#f5efe4');
      cara(g, 'y', y + d, 13.4, 14.15, 0.45, 1, L.VIDRIO, 'ventana');
      cara(g, 'y', y + d, 14.5, 15, 0, 1, tono('#235488'));
      ventanas(g, 'x', x + w, y + 0.2, y + d - 0.2, 2, 0.45, 0.55, 1, 1, 0.4);
      const m = y + d / 2, t = h + 1;
      poli(g, [[x + w + 0.1, y - 0.1, h], [x + w + 0.1, y + d + 0.1, h], [x + w + 0.1, m, t]], tono('#e3d9c8'));
      poli(g, [[x - 0.1, y + d + 0.15, h], [x + w + 0.1, y + d + 0.15, h], [x + w + 0.1, m, t], [x - 0.1, m, t]], tono('#c2694a'));
    }, 'edificio');
    // Estudio jurídico
    const juridico = cosa(13.7, (g) => {
      caja(g, 2.6, 8.5, 0, 3.5, 2.6, 2.1, '#e6dcc9');
      caja(g, 2.45, 8.35, 2.1, 3.8, 2.9, 0.22, '#d3c5ab');
      ventanas(g, 'y', 11.1, 2.8, 5.9, 4, 0.5, 1.05, 1, 1, 0.34);
      ventanas(g, 'x', 6.1, 8.6, 9.5, 1, 0.5, 1.05, 1, 1, 0.3);
      ventanas(g, 'x', 6.1, 10.1, 11, 1, 0.5, 1.05, 1, 1, 0.3);
      cara(g, 'x', 6.1, 9.55, 10.05, 0, 1.2, tono('#5b4636'));
      cartel(g, 'y', 4.35, 11.1, 1.72, 'ABOGADOS', 0.3, tono('#5b4636'));
    }, 'edificio');
    // El taller
    cosa(21, (g) => {
      caja(g, 9.8, 8.4, 0, 3.1, 2.6, 1.5, '#2e6399', '#4b80b6');
      cara(g, 'y', 11, 10, 11.7, 0, 1.05, tono('#e9f0f6'));
      for (let i = 1; i < 5; i++) cara(g, 'y', 11, 10, 11.7, i * 0.21, i * 0.21 + 0.03, tono('#a9bccd'));
      cara(g, 'y', 11, 11.95, 12.7, 0.3, 1.05, luz);
      cara(g, 'x', 12.9, 8.7, 10.7, 0.45, 1.05, luz);
      // cartel sobre el techo
      cara(g, 'y', 10.6, 10.1, 12.6, 1.5, 2.55, '#ffffff');
      cartel(g, 'y', 11.35, 10.6, 1.74, 'TG', 0.95, '#235488');
    });
    // Árboles: en Olivos los jacarandás florecen en noviembre
    [[0.9, 4.75], [2.4, 4.75]].forEach(([x, y]) => cosa(x + y, (g) => arbol(g, x, y, JACARANDA)));
    [[14.5, 7.9, VERDE], [15.1, 9, JACARANDA], [14.4, 10.7, JACARANDA], [1.2, 10.8, VERDE], [1.2, 8.2, JACARANDA], [9.3, 1, VERDE], [15.9, 0.8, VERDE], [15.4, 10.9, VERDE]]
      .forEach(([x, y, c]) => cosa(x + y, (g) => arbol(g, x, y, c, 0.56)));

    cosas.sort((a, b) => a.prof - b.prof);
    const capa = el('g', {}, svg);
    cosas.forEach((c) => capa.appendChild(c.g));

    // La moto: silueta de perfil, apoyada en el plano por el que viaja
    const moto = el('g', { class: 'moto' });
    const s = el('g', {}, moto);
    el('ellipse', { cx: 0, cy: 0, rx: 17, ry: 3, fill: '#16304d', opacity: 0.25 }, s);
    [-10, 10].forEach((cx) => { el('circle', { cx, cy: -5, r: 5, fill: '#16304d' }, s); el('circle', { cx, cy: -5, r: 2, fill: '#c6d3de' }, s); });
    el('path', { d: 'M-12 -10 L2 -10 L5 -6 L9 -16 L12 -16 L11 -7 L5 -4 L-8 -5 Z', fill: '#c2694a' }, s);
    el('path', { d: 'M-3 -11 L4 -12 L4 -5', fill: 'none', stroke: '#16304d', 'stroke-width': 3.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s);
    el('path', { d: 'M-4 -11 L-3 -23 L3 -23 L4 -13 Z', fill: '#235488' }, s);
    el('path', { d: 'M1 -21 L9 -17', stroke: '#235488', 'stroke-width': 3, 'stroke-linecap': 'round' }, s);
    el('circle', { cx: 1, cy: -28, r: 5, fill: '#ffffff', stroke: '#16304d', 'stroke-width': 1 }, s);
    el('path', { d: 'M2 -30 h4 v3 h-4 z', fill: '#16304d' }, s);
    el('rect', { x: -17, y: -24, width: 11, height: 12, fill: '#ffc94f', stroke: '#16304d', 'stroke-width': 1 }, s);
    capa.appendChild(moto);

    const orientar = { '+x': `${K},.5`, '-x': `${-K},-.5`, '+y': `${-K},.5`, '-y': `${K},-.5` };
    const poner = (x, y, dir) => {
      const [a, b] = P(x, y);
      s.setAttribute('transform', `matrix(${orientar[dir]},0,1,${a},${b}) scale(1.4)`);
      const sig = cosas.find((c) => c.prof > x + y);
      const ref = sig ? sig.g : null;
      if (moto.nextSibling !== ref) capa.insertBefore(moto, ref);
    };

    // Globos de texto (HTML, para que se lean igual en el celular)
    const globo = document.createElement('p');
    globo.className = 'globo';
    caja0.appendChild(globo);
    const avisar = (parada) => {
      const [a, b] = P(...parada.globo);
      globo.style.left = `${(a / 860) * 100}%`;
      globo.style.top = `${(b / 676) * 100}%`;
      globo.innerHTML = `<b>${parada.nombre}</b>${parada.texto}`;
      globo.classList.add('visible');
    };

    const paradas = {
      contable: { g: contable, globo: [4.9, 3, 4.3], nombre: 'Estudio contable', texto: 'PC de facturación lista' },
      juridico: { g: juridico, globo: [4.3, 9.8, 2.6], nombre: 'Estudio jurídico', texto: 'Archivos con respaldo' },
      inmo: { g: inmo, globo: [11, 3, 2.2], nombre: 'Inmobiliaria', texto: 'Red y Wi-Fi estables' },
      casa: { g: casa, globo: [14.4, 2.8, 2.6], nombre: 'Tu casa', texto: 'Notebook reparada' },
    };
    // Recorrido: [x, y, parada]
    const ruta = [[10.6, 5.9], [4.9, 5.9, 'contable'], [7.9, 5.9], [7.9, 9.8, 'juridico'], [7.9, 5.9], [11, 5.9, 'inmo'], [14.4, 5.9, 'casa'], [10.6, 5.9]];

    if (quieto) {
      svg.querySelectorAll('.edificio').forEach((g) => g.classList.add('encendido'));
      poner(11, 5.9, '+x');
      avisar(paradas.inmo);
      return;
    }

    let tramo = 0, t = 0, espera = 0.8, antes = 0, visible = true, pausa = false, id = 0;
    poner(...ruta[0], '-x');
    const cuadro = (ahora) => {
      id = 0;
      const dt = Math.min((ahora - (antes || ahora)) / 1000, 0.05);
      antes = ahora;
      if (espera > 0) {
        espera -= dt;
        if (espera <= 0) globo.classList.remove('visible');
      } else {
        const a = ruta[tramo], b = ruta[tramo + 1];
        const largo = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
        t = Math.min(1, t + (dt * 3.4) / largo);
        const k = b[2] ? 1 - (1 - t) ** 1.6 : t;
        const dir = b[0] > a[0] ? '+x' : b[0] < a[0] ? '-x' : b[1] > a[1] ? '+y' : '-y';
        poner(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, dir);
        if (t === 1) {
          t = 0;
          tramo++;
          const p = paradas[b[2]];
          if (p) { p.g.classList.add('encendido'); avisar(p); espera = 2.4; }
          if (tramo === ruta.length - 1) {
            tramo = 0; espera = 2;
            setTimeout(() => svg.querySelectorAll('.encendido').forEach((g) => g.classList.remove('encendido')), 1200);
          }
        }
      }
      seguir();
    };
    const seguir = () => { if (!id && visible && !pausa && !document.hidden) id = requestAnimationFrame(cuadro); };
    const frenar = () => { cancelAnimationFrame(id); id = 0; antes = 0; };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? seguir() : frenar(); }).observe(caja0);
    document.addEventListener('visibilitychange', () => (document.hidden ? frenar() : seguir()));

    const boton = document.querySelector('[data-pausa]');
    boton.hidden = false;
    boton.addEventListener('click', () => {
      pausa = !pausa;
      boton.textContent = pausa ? 'Reanudar animación' : 'Pausar animación';
      pausa ? frenar() : seguir();
    });
  }

  // ── Empresas: la oficina ───────────────────────────────────
  function oficina(caja0) {
    const svg = el('svg', { viewBox: '0 0 760 640', 'aria-hidden': 'true' }, caja0);
    const { P, poli, plano, caja, cara, cartel } = lapiz(42, 372, 200);
    const base = el('g', {}, svg);
    caja(base, 0, 0, -0.3, 10, 8, 0.3, '#8fa8bd', '#dfe8ef');
    for (let i = 1; i < 10; i++) plano(base, i, 0, 0.025, 8, 0, '#cbd8e2');
    for (let i = 1; i < 8; i++) plano(base, 0, i, 10, 0.025, 0, '#cbd8e2');
    // paredes del fondo
    poli(base, [[0, 0, 0], [10, 0, 0], [10, 0, 4], [0, 0, 4]], '#e3ecf3');
    poli(base, [[0, 0, 0], [0, 8, 0], [0, 8, 4], [0, 0, 4]], '#cfdde8');
    poli(base, [[0, 0, 4], [10, 0, 4], [10, -0.2, 4], [-0.2, -0.2, 4], [-0.2, 8, 4], [0, 8, 4]], '#235488');
    cara(base, 'x', 0, 4.6, 7.2, 1.3, 3.1, '#a9cbe6');
    cara(base, 'x', 0, 5.87, 5.93, 1.3, 3.1, '#f7fafc');
    cara(base, 'x', 0, 4.6, 7.2, 2.17, 2.23, '#f7fafc');

    const parte = (n) => el('g', { class: 'parte', 'data-parte': n }, svg);

    // Cuentas: tablero en la pared
    const cuentas = parte('cuentas');
    cara(cuentas, 'y', 0.02, 5.2, 9.2, 1.2, 3.5, '#16406b');
    cara(cuentas, 'y', 0.03, 5.3, 9.1, 1.3, 3.4, '#235488');
    ['#ffc94f', '#ffffff', '#9a86d1', '#d98f6c', '#ffffff', '#ffc94f'].forEach((c, i) => {
      const x = 5.75 + (i % 3) * 1.15, z = 2.45 - Math.floor(i / 3) * 0.95;
      cara(cuentas, 'y', 0.04, x - 0.4, x + 0.5, z - 0.05, z + 0.75, '#3f73a8');
      const [a, b] = P(x + 0.05, 0.04, z + 0.5);
      el('ellipse', { cx: a, cy: b, rx: 6, ry: 7.5, fill: c }, cuentas);
      cara(cuentas, 'y', 0.05, x - 0.22, x + 0.32, z + 0.05, z + 0.24, c);
    });

    // Redes: rack, router y cable
    const redes = parte('redes');
    caja(redes, 0.3, 0.4, 0, 1.5, 1.4, 3, '#2b4a68', '#3f6286');
    for (let i = 0; i < 6; i++) {
      cara(redes, 'y', 1.8, 0.42, 1.68, 0.3 + i * 0.43, 0.6 + i * 0.43, '#16304d');
      cara(redes, 'y', 1.81, 0.5, 0.62, 0.4 + i * 0.43, 0.5 + i * 0.43, '#7fe0a8', 'led');
      cara(redes, 'y', 1.81, 0.72, 0.84, 0.4 + i * 0.43, 0.5 + i * 0.43, '#ffc94f', 'led');
    }
    caja(redes, 3.2, 0.1, 2.9, 0.9, 0.3, 0.22, '#ffffff');
    [0.34, 0.6, 0.86].forEach((r) => {
      const [a, b] = P(3.65, 0.1, 3.3);
      el('path', { d: `M${a - r * 32} ${b - r * 34} Q${a} ${b - r * 34 - 18 * r - 6} ${a + r * 32} ${b - r * 34}`, class: 'onda' }, redes);
    });
    const cable = (a) => el('polyline', { points: a.map((p) => P(...p).join(',')).join(' '), class: 'cable' }, redes);
    cable([[1.8, 1.2, 0], [2.4, 1.2, 0], [2.4, 3, 0], [3, 3, 0]]);
    cable([[2.4, 1.2, 0], [5.9, 1.2, 0], [5.9, 3, 0], [6.4, 3, 0]]);
    cable([[2.4, 3, 0], [2.4, 6, 0], [2.7, 6, 0]]);

    // Equipos: puestos de trabajo
    const equipos = parte('equipos');
    const puesto = (x, y) => {
      [[x + 0.05, y + 0.05], [x + 2.35, y + 0.05], [x + 0.05, y + 1.1], [x + 2.35, y + 1.1]].forEach(([a, b]) => caja(equipos, a, b, 0, 0.1, 0.1, 0.95, '#7d8f9f'));
      caja(equipos, x + 1.85, y + 0.25, 0, 0.45, 0.8, 0.8, '#16406b', '#2e6399');
      caja(equipos, x, y, 0.95, 2.5, 1.25, 0.1, '#d9b48c', '#ecd0ae');
      caja(equipos, x + 1, y + 0.3, 1.05, 0.3, 0.16, 0.3, '#5d7185');
      caja(equipos, x + 0.4, y + 0.3, 1.3, 1.55, 0.12, 1, '#16304d');
      cara(equipos, 'y', y + 0.43, x + 0.48, x + 1.87, 1.38, 2.22, '#8fc3ec');
      [0.62, 0.95, 0.75].forEach((l, i) => cara(equipos, 'y', y + 0.44, x + 0.6, x + 0.6 + l, 2 - i * 0.2, 2.08 - i * 0.2, i ? '#d6eafa' : '#ffffff'));
      plano(equipos, x + 0.55, y + 0.75, 1.2, 0.34, 1.06, '#f7fafc');
      // silla
      caja(equipos, x + 0.95, y + 1.95, 0, 0.12, 0.12, 0.5, '#5d7185');
      caja(equipos, x + 0.6, y + 1.6, 0.5, 0.85, 0.8, 0.14, '#9a86d1');
      caja(equipos, x + 0.6, y + 2.36, 0.64, 0.85, 0.12, 0.8, '#9a86d1');
    };
    puesto(3, 2.6);
    puesto(6.4, 2.6);

    // Reparación: mesa de trabajo con una PC abierta
    const rep = parte('reparacion');
    [[2.85, 5.55], [6.0, 5.55], [2.85, 7.1], [6.0, 7.1]].forEach(([a, b]) => caja(rep, a, b, 0, 0.12, 0.12, 0.95, '#7d8f9f'));
    caja(rep, 2.7, 5.4, 0.95, 3.6, 2, 0.12, '#b98f66', '#d9b48c');
    plano(rep, 2.95, 5.65, 3.1, 1.5, 1.08, '#4b80b6');
    // gabinete acostado, sin tapa
    caja(rep, 3.2, 5.8, 1.08, 1.6, 1.15, 0.45, '#cfdde8', '#16304d');
    plano(rep, 3.32, 5.92, 0.85, 0.9, 1.54, '#4f9a76');
    caja(rep, 3.5, 6.1, 1.54, 0.35, 0.35, 0.2, '#a9bccd');
    plano(rep, 3.98, 5.98, 0.07, 0.75, 1.55, '#ffc94f');
    plano(rep, 4.1, 5.98, 0.07, 0.75, 1.55, '#ffc94f');
    caja(rep, 4.28, 5.95, 1.54, 0.4, 0.55, 0.08, '#c2694a');
    caja(rep, 5.2, 5.85, 1.08, 0.55, 0.4, 0.1, '#ffffff');
    plano(rep, 5.05, 6.6, 0.85, 0.1, 1.09, '#ffc94f');
    plano(rep, 5.05, 6.85, 0.85, 0.1, 1.09, '#ffffff');
    // planta
    const planta = el('g', {}, svg);
    caja(planta, 8.6, 6.2, 0, 0.7, 0.7, 0.7, '#c2694a');
    [[-14, -28, -28], [0, -40, 0], [14, -28, 28], [-7, -36, -14], [8, -36, 14]].forEach(([dx, dy, r]) => {
      const [a, b] = P(8.95, 6.55, 0.75);
      el('ellipse', { cx: a + dx, cy: b + dy * 0.75, rx: 7, ry: 21, fill: r % 28 ? '#5c9077' : '#6fa287', transform: `rotate(${r} ${a + dx} ${b + dy * 0.75})` }, planta);
    });

    // La lista de la izquierda enciende cada parte
    const botones = [...document.querySelectorAll('[data-servicio]')];
    const elegir = (n) => {
      botones.forEach((b) => {
        const si = b.dataset.servicio === n;
        b.setAttribute('aria-expanded', si);
        b.closest('li').classList.toggle('activo', si);
      });
      svg.querySelectorAll('.parte').forEach((p) => p.classList.toggle('apagada', p.dataset.parte !== n));
    };
    botones.forEach((b) => b.addEventListener('click', () => elegir(b.dataset.servicio)));
    svg.querySelectorAll('.parte').forEach((p) => p.addEventListener('click', () => elegir(p.dataset.parte)));
    elegir('equipos');
  }

  // ── Particulares: la notebook desarmada ────────────────────
  function notebook(caja0) {
    const svg = el('svg', { viewBox: '0 0 580 560', 'aria-hidden': 'true' }, caja0);
    const { P, plano, caja, cara } = lapiz(40, 150, 330);
    const W = 5, D = 3.6;
    const capa = (sube, dibujar, nombre) => {
      const g = el('g', { class: 'capa' }, svg);
      g.style.setProperty('--sube', `${-sube}px`);
      dibujar(g);
      const [a, b] = P(W, 0, 0.15);
      el('line', { x1: a + 6, y1: b, x2: a + 44, y2: b, class: 'guia' }, g);
      const t = el('text', { x: a + 50, y: b + 5, class: 'rotulo' }, g);
      t.textContent = nombre;
    };
    capa(0, (g) => {
      caja(g, 0, 0, 0, W, D, 0.22, '#2e6399', '#1b4a7a');
      caja(g, 0.5, 2.1, 0.22, 4, 1.1, 0.12, '#16304d', '#2b4a68');
      [0, 1, 2].forEach((i) => plano(g, 0.62 + i * 1.32, 2.2, 1.18, 0.9, 0.35, '#3f6286'));
    }, 'Batería');
    capa(95, (g) => {
      caja(g, 0.25, 0.25, 0, W - 0.5, D - 0.5, 0.08, '#3f8465', '#4f9a76');
      caja(g, 0.7, 0.6, 0.08, 1, 1, 0.12, '#a9bccd', '#dfe8ef');
      caja(g, 2.2, 0.55, 0.08, 1.5, 0.3, 0.12, '#16304d', '#2b4a68');
      caja(g, 2.2, 1.05, 0.08, 1.5, 0.3, 0.12, '#16304d', '#2b4a68');
      caja(g, 2.6, 2, 0.08, 1.6, 0.6, 0.08, '#c2694a', '#ffc94f');
      [[0.6, 2.2], [1, 2.2], [1.4, 2.2], [0.6, 2.6], [1, 2.6]].forEach(([x, y]) => caja(g, x, y, 0.08, 0.2, 0.2, 0.1, '#ffffff'));
    }, 'Disco y memoria');
    capa(185, (g) => {
      caja(g, 0, 0, 0, W, D, 0.14, '#a9bccd', '#dfe8ef');
      for (let f = 0; f < 4; f++) for (let i = 0; i < 11; i++) plano(g, 0.35 + i * 0.39, 0.35 + f * 0.38, 0.32, 0.31, 0.15, '#16406b');
      plano(g, 1.7, 2.25, 1.6, 1, 0.15, '#c3d1dc');
    }, 'Teclado');
    capa(275, (g) => {
      caja(g, 0, 0, 0, W, D, 0.12, '#16304d', '#16304d');
      plano(g, 0.18, 0.18, W - 0.36, D - 0.36, 0.13, '#8fc3ec');
      plano(g, 0.7, 0.7, 2.2, 0.22, 0.14, '#ffffff');
      plano(g, 0.7, 1.15, 3.2, 0.16, 0.14, '#cfe6f8');
      plano(g, 0.7, 1.5, 2.8, 0.16, 0.14, '#cfe6f8');
      plano(g, 0.7, 2.3, 1.1, 0.5, 0.14, '#ffc94f');
    }, 'Pantalla');
    new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { caja0.classList.add('abierta'); o.disconnect(); }
    }, { threshold: 0.45 }).observe(caja0);
  }

  const dibujar = { ciudad, oficina, notebook };
  document.querySelectorAll('[data-escena]').forEach((n) => dibujar[n.dataset.escena](n));
})();
