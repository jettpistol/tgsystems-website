// Ilustraciones de TG Systems, dibujadas en código (SVG isométrico, sin imágenes ni librerías).
// - ciudad():   nuestro auto recorre la cuadra; cada edificio se enciende al pasarle el mouse (hero)
// - notebook(): la notebook que se desarma al bajar (sección Reparación)
// - remoto():   la notebook conectada (sección Cobertura)
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const K = 0.866;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Herramientas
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
    // Letrero de techo con el ícono del rubro
    const letrero = (g, x, y, z, c, icono, lado = 0.95) => {
      caja(g, x, y, z, lado, 0.14, lado, c);
      const [tx, ty] = P(x, y + 0.15, z + lado);
      const k = (lado * U) / 24;
      const { relleno, linea } = ICONOS[icono];
      const dibujo = el('g', { transform: `matrix(${K * k} ${0.5 * k} 0 ${k} ${tx} ${ty}) translate(12 12) scale(.86) translate(-12 -12)` }, g);
      el('path', { d: relleno, fill: '#ffffff', 'fill-rule': 'evenodd' }, dibujo);
      if (linea) el('path', { d: linea, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.8 }, dibujo);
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
    return { P, tono, poli, plano, caja, cara, ventanas, cartel, letrero, arbol, U, VIDRIO };
  };

  // Íconos de los letreros de techo, en blanco sobre una grilla de 24 x 24. 'relleno' = forma; 'linea' = trazo
  const ICONOS = {
    cruz: { relleno: 'M9.8 3.5h4.4v6.3h6.3v4.4h-6.3v6.3H9.8v-6.3H3.5V9.8h6.3z' },
    calculadora: { relleno: 'M5 2.5h14v19H5zM7.5 5v4h9V5zM7.5 11.2v2.6h2.4v-2.6zM10.8 11.2v2.6h2.4v-2.6zM14.1 11.2v2.6h2.4v-2.6zM7.5 16v2.6h2.4V16zM10.8 16v2.6h2.4V16zM14.1 16v2.6h2.4V16z' },
    balanza: { relleno: 'M1.8 13.5h8.4a4.2 4.2 0 0 1-8.4 0zM13.8 13.5h8.4a4.2 4.2 0 0 1-8.4 0zM7 19.6h10v2.2H7z', linea: 'M12 2.5v18M5 6h14M6 6l-3.2 7.5M6 6l3.2 7.5M18 6l-3.2 7.5M18 6l3.2 7.5' },
    llave: { relleno: 'M7.5 6.5a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11zM7.5 9.7a2.3 2.3 0 1 0 0 4.6a2.3 2.3 0 1 0 0-4.6zM12.4 10.6H22v6h-2.8v-3.2h-1.7v2.4h-2.8v-2.4h-2.3z' },
    maletin: { relleno: 'M8 3h8v4h5.5v5.6h-19V7H8zM10.2 5.2V7h3.6V5.2zM2.5 14.2h7.3v2h4.4v-2h7.3v6.3h-19z' },
    birrete: { relleno: 'M12 4L23 9.5L12 15L1 9.5zM5.5 13.4L12 16.7l6.5-3.3v4c-3.4 3.4-9.6 3.4-13 0zM20 11.8l1.8-.9v7.3H20z' },
    escuadra: { relleno: 'M3 2.5L21.5 21H3zM7 12v5h5z' },
    bolsa: { relleno: 'M3.8 8h16.4l1.3 13.5h-19z', linea: 'M8 10V7a4 4 0 0 1 8 0v3' },
    notebook: { relleno: 'M4 4.5h16v11.8H4zM6.2 6.7v7.4h11.6V6.7zM1.5 17.5h21v2.6h-21z' },
  };

  // Hero: la cuadra
  function ciudad(caja0) {
    const noche = document.documentElement.classList.contains('noche');
    caja0.querySelectorAll('svg, .globo').forEach((n) => n.remove());
    const ANCHO = 900, ARRIBA = 62, ALTO = 622;
    const svg = el('svg', { viewBox: `0 ${ARRIBA} ${ANCHO} ${ALTO}`, 'aria-hidden': 'true' }, caja0);
    const L = lapiz(30, 378, 178, noche);
    const { P, tono, poli, plano, caja, cara, ventanas, cartel, letrero, arbol } = L;
    const JACARANDA = '#9a86d1', VERDE = '#6fa287';

    // Base: vereda y asfalto
    const suelo = el('g', {}, svg);
    caja(suelo, -2.5, 0, -0.7, 22.5, 12, 0.7, '#a9bccd', '#eef3f7');
    plano(suelo, -2.5, 5, 22.5, 1.8, 0, '#a5b6c6');
    plano(suelo, 7, 0, 1.8, 12, 0, '#a5b6c6');
    for (let x = -1.8; x < 19.5; x += 1.1) if (x < 6.4 || x > 9) plano(suelo, x, 5.87, 0.55, 0.07, 0, '#e8eef3');
    for (let y = 0.4; y < 11.8; y += 1.1) if (y < 4.4 || y > 7) plano(suelo, 7.87, y, 0.07, 0.55, 0, '#e8eef3');
    for (let i = 0; i < 5; i++) {
      plano(suelo, 6.45, 5.12 + i * 0.35, 0.42, 0.18, 0, '#f6f9fb');
      plano(suelo, 8.95, 5.12 + i * 0.35, 0.42, 0.18, 0, '#f6f9fb');
    }
    [[-2, 0.5, 8.5, 4], [9.4, 0.5, 10.1, 4], [-2, 7.4, 8.4, 4], [9.4, 7.4, 10.1, 4]].forEach(([x, y, w, d]) =>
      plano(suelo, x, y, w, d, 0, '#dde7ee'));
    plano(suelo, 17.2, 7.7, 2.1, 3.4, 0, '#b5d0bf');

    const cosas = [];
    const cosa = (prof, dibujar, cls) => {
      const g = el('g', cls ? { class: cls } : {});
      dibujar(g);
      cosas.push({ prof, g });
      return g;
    };

    // Estudio contable
    const contable = cosa(7.4, (g) => {
      caja(g, 3.4, 1.6, 0, 3, 2.8, 3.9, '#f3f6f8', '#dbe5ed');
      ventanas(g, 'y', 4.4, 3.5, 6.3, 4, 1.35, 0.6, 3, 0.86);
      ventanas(g, 'x', 6.4, 1.7, 4.3, 3, 0.45, 0.6, 4, 0.87);
      cara(g, 'y', 4.4, 3.5, 6.3, 0.72, 1.18, tono('#235488'));
      cartel(g, 'y', 4.9, 4.4, 0.83, 'CONTADORES', 0.36, '#ffffff');
      cara(g, 'y', 4.4, 3.6, 5.1, 0, 0.62, L.VIDRIO, 'ventana');
      cara(g, 'y', 4.4, 5.3, 6.1, 0, 0.62, tono('#16406b'));
      caja(g, 5.2, 1.9, 3.9, 0.8, 0.6, 0.35, '#b9c8d5');
      letrero(g, 4, 3.6, 3.9, '#235488', 'calculadora');
    }, 'edificio');
    // Inmobiliaria
    const inmo = cosa(13.6, (g) => {
      caja(g, 9.7, 1.5, 0, 2.7, 2.9, 1.9, '#d98f6c');
      cara(g, 'y', 4.4, 9.85, 11.4, 0.12, 1.12, L.VIDRIO, 'ventana');
      cara(g, 'y', 4.4, 11.55, 12.2, 0, 1.12, tono('#6b3f2c'));
      ventanas(g, 'x', 12.4, 1.7, 4.2, 3, 0.4, 0.7, 1, 1);
      cara(g, 'y', 4.4, 9.7, 12.4, 1.24, 1.74, tono('#ffffff'));
      cartel(g, 'y', 11.05, 4.4, 1.37, 'INMOBILIARIA', 0.31, tono('#8c4a30'));
      letrero(g, 10.55, 3.3, 1.9, '#a8543a', 'llave');
    }, 'edificio');
    // Casa
    const casa = cosa(20.5, (g) => {
      const [x, y, w, d, h] = [16.9, 1.6, 2.3, 2.4, 1.3];
      caja(g, x, y, 0, w, d, h, '#f5efe4');
      cara(g, 'y', y + d, x + 0.2, x + 0.95, 0.45, 1, L.VIDRIO, 'ventana');
      cara(g, 'y', y + d, x + 1.3, x + 1.8, 0, 1, tono('#235488'));
      ventanas(g, 'x', x + w, y + 0.2, y + d - 0.2, 2, 0.45, 0.55, 1, 1, 0.4);
      const m = y + d / 2, t = h + 1;
      letrero(g, x + 0.6, m - 0.25, t - 0.12, '#235488', 'notebook');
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
      letrero(g, 3.85, 9.9, 2.32, '#7a5c43', 'balanza');
    }, 'edificio');
    // Pyme
    const pyme = cosa(21, (g) => {
      caja(g, 9.8, 8.4, 0, 3.1, 2.6, 1.5, '#5f9c81', '#86b9a1');
      cara(g, 'y', 11, 10, 11.7, 0, 1.05, tono('#e9f0f6'));
      for (let i = 1; i < 5; i++) cara(g, 'y', 11, 10, 11.7, i * 0.21, i * 0.21 + 0.03, tono('#a9bccd'));
      cara(g, 'y', 11, 11.95, 12.7, 0.3, 1.05, L.VIDRIO, 'ventana');
      ventanas(g, 'x', 12.9, 8.6, 10.8, 2, 0.45, 0.6, 1, 1);
      letrero(g, 9.9, 10.45, 1.5, '#2f6b51', 'maletin', 0.9);
      cara(g, 'y', 10.6, 10.8, 12.85, 1.5, 2.4, tono('#ffffff'));
      cartel(g, 'y', 11.82, 10.6, 1.74, 'PYME', 0.6, tono('#2f6b51'));
    }, 'edificio');
    // Los que siguen se dibujan desde 0,0 y se apoyan en su lote
    const lote = (prof, x, y, escala, dibujar) => cosa(prof, (g) => {
      const [a, b] = P(x, y), [c, d] = P(0, 0);
      dibujar(el('g', { transform: `translate(${a - c * escala} ${b - d * escala}) scale(${escala})` }, g));
    }, 'edificio');
    const escuela = lote(10, -1.8, 8.7, 0.92, (g) => {
      caja(g, 0, 0, 0, 4.4, 2.2, 2, '#efd9a7');
      ventanas(g, 'y', 2.2, 0.15, 1.65, 2, 0.35, 0.5, 2, 0.8);
      ventanas(g, 'y', 2.2, 2.75, 4.25, 2, 0.35, 0.5, 2, 0.8);
      ventanas(g, 'x', 4.4, 0.15, 2.05, 3, 0.35, 0.5, 2, 0.8);
      caja(g, 1.65, 2.2, 0, 1.1, 0.25, 2.5, '#c9785a');
      cara(g, 'y', 2.46, 1.9, 2.5, 0, 0.95, tono('#5b3a2c'));
      cara(g, 'y', 2.46, 1.95, 2.45, 1.75, 2.2, L.VIDRIO, 'ventana');
      cartel(g, 'y', 2.2, 2.47, 1.27, 'ESCUELA', 0.23, '#ffffff');
      letrero(g, 1.72, 2.25, 2.5, '#a8543a', 'birrete');
      caja(g, 3.4, 1, 2, 0.06, 0.06, 1.7, '#8b9cab');
      ['#74b3e0', '#ffffff', '#74b3e0'].forEach((c, i) => cara(g, 'y', 1.06, 3.46, 4.4, 3.1 + i * 0.19, 3.29 + i * 0.19, tono(c)));
    });
    const salud = lote(5, 0, 1.8, 0.98, (g) => {
      caja(g, 0, 0, 0, 3.1, 2.4, 2.7, '#eef5f6', '#d3e6e8');
      ventanas(g, 'y', 2.4, 0.1, 3, 4, 1.5, 0.75, 1, 1);
      ventanas(g, 'x', 3.1, 0.15, 2.25, 3, 0.4, 0.65, 2, 1.1);
      cara(g, 'y', 2.4, 0, 3.1, 0.92, 1.36, tono('#2c8c93'));
      cartel(g, 'y', 1.55, 2.4, 1.03, 'CONSULTORIOS', 0.31, '#ffffff');
      cara(g, 'y', 2.4, 0.2, 1.7, 0.1, 0.8, L.VIDRIO, 'ventana');
      cara(g, 'y', 2.4, 1.95, 2.75, 0, 0.8, tono('#1d6268'));
      letrero(g, 1.2, 1.6, 2.7, '#2c8c93', 'cruz');
    });
    const arquitectura = lote(17.5, 12.9, 1.6, 0.95, (g) => {
      caja(g, 0.5, 0.2, 0, 2.6, 2, 1.1, '#6d7f90');
      ventanas(g, 'y', 2.2, 0.6, 2.2, 2, 0.12, 0.85, 1, 1, 0.1);
      cara(g, 'y', 2.2, 2.4, 2.9, 0, 0.9, tono('#c2694a'));
      caja(g, 0, 0, 1.1, 3.6, 2.4, 1.2, '#f7f3ec');
      cara(g, 'y', 2.4, 0.2, 3.4, 1.62, 2.14, L.VIDRIO, 'ventana');
      cartel(g, 'y', 1.8, 2.4, 1.24, 'ARQUITECTURA', 0.29, tono('#3a4b5c'));
      ventanas(g, 'x', 3.6, 0.15, 2.25, 2, 1.35, 0.75, 1, 1);
      caja(g, 0.4, 0.3, 2.3, 1.9, 1.6, 0.95, '#c2694a');
      ventanas(g, 'y', 1.9, 0.45, 2.25, 2, 2.5, 0.55, 1, 1);
      ventanas(g, 'x', 2.3, 0.4, 1.8, 2, 2.5, 0.55, 1, 1);
      letrero(g, 0.9, 1.2, 3.25, '#3a4b5c', 'escuadra');
    });
    const comercio = lote(24, 13.6, 8.5, 1, (g) => {
      caja(g, 0, 0, 0, 3.2, 2.2, 2.2, '#f0d5cf');
      cara(g, 'y', 2.2, 0.2, 2, 0.2, 1.1, L.VIDRIO, 'ventana');
      cara(g, 'y', 2.2, 2.2, 2.95, 0, 1.1, tono('#7c3650'));
      ventanas(g, 'x', 3.2, 0.2, 2, 2, 0.4, 0.8, 1, 1);
      cara(g, 'y', 2.2, 0.1, 3.1, 1.62, 2.08, tono('#9c4766'));
      cartel(g, 'y', 1.6, 2.2, 1.73, 'COMERCIO', 0.34, '#ffffff');
      letrero(g, 1.1, 1.3, 2.2, '#9c4766', 'bolsa');
      for (let i = 0; i < 8; i++) poli(g, [[i * 0.4, 2.2, 1.55], [(i + 1) * 0.4, 2.2, 1.55], [(i + 1) * 0.4, 2.8, 1.15], [i * 0.4, 2.8, 1.15]], tono(i % 2 ? '#ffffff' : '#d9607f'));
    });
    // Árboles
    [[-1.3, 1.6], [-1.3, 3.4]].forEach(([x, y]) => cosa(x + y, (g) => arbol(g, x, y, JACARANDA)));
    [[18.2, 7.9, VERDE], [18.8, 9, JACARANDA], [18.1, 10.7, JACARANDA], [9.3, 1, VERDE], [19.4, 0.8, VERDE], [19.1, 10.9, VERDE]]
      .forEach(([x, y, c]) => cosa(x + y, (g) => arbol(g, x, y, c, 0.56)));

    cosas.sort((a, b) => a.prof - b.prof);
    const capa = el('g', {}, svg);
    cosas.forEach((c) => capa.appendChild(c.g));

    // Cada edificio en su ficha de "para quién", apoyado en el borde izquierdo para que todos queden alineados con la línea
    Object.entries({ contable, juridico, inmo, pyme, escuela, salud, arquitectura, comercio }).forEach(([n, g]) => {
      const lugar = document.querySelector(`[data-edificio="${n}"]`);
      const { x, y, width, height } = g.getBBox();
      lugar.replaceChildren();
      el('svg', { viewBox: `${x} ${y} ${width} ${height}`, preserveAspectRatio: 'xMinYMin', 'aria-hidden': 'true' }, lugar).appendChild(g.cloneNode(true));
    });

    // Nuestro auto, armado una vez por dirección. Se dibuja centrado en 0,0 y después se traslada.
    const [cx0, cy0] = P(0, 0);
    const logo = document.querySelector('.cabeza img').src;
    const auto = el('g', { class: 'auto' });
    const armar = (eje, s) => {
      const g = el('g', { visibility: 'hidden' }, auto);
      const A = 0.42; // medio ancho
      const bloque = (a, b, z, h, m, c, techo) => {
        const [d, h2] = s > 0 ? [a, b] : [-b, -a];
        eje === 'x' ? caja(g, d, -m, z, h2 - d, m * 2, h, c, techo) : caja(g, -m, d, z, m * 2, h2 - d, h, c, techo);
      };
      const lado = eje === 'x' ? 'y' : 'x';
      const costado = (a, b, z0, z1, c) => { const [d, h] = s > 0 ? [a, b] : [-b, -a]; cara(g, lado, A + 0.005, d, h, z0, z1, c); };
      const frente = (a, b, z0, z1, c, fin) => cara(g, eje, fin, a, b, z0, z1, c);
      const azul = '#2465a8', vidrio = noche ? '#31577c' : '#bfe0f5';
      const [sx, sy] = P(0, 0);
      el('ellipse', { cx: sx, cy: sy + 3, rx: 36, ry: 17, fill: '#11283f', opacity: 0.16 }, g);
      const capot = () => bloque(0.62, 1.15, 0.16, 0.42, A, azul);
      const cabina = () => bloque(-1.15, 0.62, 0.16, 1, A, azul, '#4b86c2');
      if (s > 0) { cabina(); capot(); } else { capot(); cabina(); }
      costado(0.12, 0.54, 0.66, 1.04, vidrio);
      if (s > 0) {
        frente(-0.35, 0.35, 0.64, 1.06, vidrio, 0.625);
        frente(-0.38, -0.2, 0.34, 0.48, '#ffe08a', 1.155);
        frente(0.2, 0.38, 0.34, 0.48, '#ffe08a', 1.155);
      } else {
        frente(-0.33, 0.33, 0.68, 1.04, vidrio, 1.155);
        frente(-0.4, -0.28, 0.36, 0.56, '#e0523f', 1.155);
        frente(0.28, 0.4, 0.36, 0.56, '#e0523f', 1.155);
      }
      const sesgo = (a, z) => {
        const [tx, ty] = eje === 'x' ? P(a, A + 0.01, z) : P(A + 0.01, a, z);
        return `matrix(${K} ${eje === 'x' ? 0.5 : -0.5} 0 1 ${tx} ${ty})`;
      };
      [-0.72, 0.72].forEach((a) => {
        el('circle', { r: 6.4, fill: '#11283f', transform: sesgo(a, 0.2) }, g);
        el('circle', { r: 2.6, fill: '#c6d3de', transform: sesgo(a, 0.2) }, g);
      });
      // El logo va en el costado, siempre derecho
      const largo = 1.2, desde = s > 0 ? -1.12 : -0.08;
      const ini = eje === 'x' ? desde : desde + largo;
      el('image', { href: logo, width: largo * 30, height: (largo * 30 * 179) / 440, transform: sesgo(ini, 1.02), class: 'logo-auto' }, g);
      return g;
    };
    const vistas = { '+x': armar('x', 1), '-x': armar('x', -1), '+y': armar('y', 1), '-y': armar('y', -1) };
    capa.appendChild(auto);

    // El mismo auto, en la sección de cobertura
    {
      const lugar = document.querySelector('[data-dibujo="auto"]');
      const { x, y, width, height } = vistas['+x'].getBBox();
      const copia = vistas['+x'].cloneNode(true);
      copia.removeAttribute('visibility');
      lugar.replaceChildren();
      el('svg', { viewBox: `${x} ${y} ${width} ${height}`, 'aria-hidden': 'true' }, lugar).appendChild(copia);
    }
    let dirAntes = '';
    const poner = (x, y, dir, alfa) => {
      const [a, b] = P(x, y);
      auto.setAttribute('transform', `translate(${(a - cx0).toFixed(1)} ${(b - cy0).toFixed(1)})`);
      auto.setAttribute('opacity', alfa.toFixed(2));
      if (dir !== dirAntes) {
        for (const d in vistas) vistas[d].setAttribute('visibility', d === dir ? 'visible' : 'hidden');
        dirAntes = dir;
      }
      const sig = cosas.find((c) => c.prof > x + y);
      const ref = sig ? sig.g : null;
      if (auto.nextSibling !== ref) capa.insertBefore(auto, ref);
    };

    // Cada edificio se enciende al señalarlo (o al tocarlo) y se apaga al salir
    const globo = document.createElement('p');
    globo.className = 'globo';
    caja0.appendChild(globo);
    const lugares = [
      [contable, [4.5, 3.6, 5], 'Estudio contable', 'Gestión contable y sueldos'],
      [juridico, [4.3, 9.9, 3.4], 'Estudio jurídico', 'Archivo digital y agenda'],
      [inmo, [11, 3.3, 3], 'Inmobiliaria', 'CRM y portales'],
      [casa, [18, 2.6, 3.3], 'Profesional', 'Arreglo de notebooks'],
      [pyme, [11.3, 10.5, 2.6], 'Pyme', 'ERP y CRM'],
      [escuela, [0.2, 10.8, 3.3], 'Escuela', 'Campus virtual'],
      [salud, [1.6, 3.4, 3.7], 'Consultorio', 'Historia clínica y turnos online'],
      [arquitectura, [14.2, 2.8, 4.5], 'Arquitectura', 'Equipos para CAD y BIM'],
      [comercio, [15.2, 9.8, 3.3], 'Comercio', 'Punto de venta y stock'],
    ];
    let prendido = null;
    const apagar = () => { prendido?.classList.remove('encendido'); prendido = null; globo.classList.remove('visible'); };
    lugares.forEach(([g, donde, nombre, texto]) => {
      const prender = () => {
        apagar();
        prendido = g;
        g.classList.add('encendido');
        const [a, b] = P(...donde);
        globo.style.left = `${(a / ANCHO) * 100}%`;
        globo.style.top = `${((b - ARRIBA) / ALTO) * 100}%`;
        globo.innerHTML = `<b>${nombre}</b>${texto}`;
        // Cerca del borde de la pantalla, el cartel se corre y la flecha sigue apuntando al edificio
        const { left, width } = caja0.getBoundingClientRect();
        const centro = left + (a / ANCHO) * width, medio = globo.offsetWidth / 2, borde = document.documentElement.clientWidth - 8;
        const corre = Math.max(0, 8 + medio - centro) - Math.max(0, centro + medio - borde);
        globo.style.marginLeft = `${corre}px`;
        globo.style.setProperty('--flecha', `${-corre}px`);
        globo.classList.add('visible');
      };
      g.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && prender());
      g.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && apagar());
      g.addEventListener('click', (e) => e.pointerType !== 'mouse' && (prendido === g ? apagar() : prender()));
    });
    svg.addEventListener('click', (e) => { if (e.pointerType !== 'mouse' && !e.target.closest('.edificio')) apagar(); });

    // Recorridos: por la derecha, entrando por un borde y saliendo por otro
    const rutas = [
      [[-1.6, 6.36], [7.42, 6.36], [7.42, 10.8]],
      [[8.38, 10.8], [8.38, 6.36], [19, 6.36]],
      [[19, 5.44], [-1.6, 5.44]],
      [[7.42, 1.2], [7.42, 6.36], [19, 6.36]],
      [[19, 5.44], [8.38, 5.44], [8.38, 1.2]],
    ].map((r) => {
      const tramos = r.slice(1).map((b, i) => {
        const a = r[i];
        return { a, b, largo: Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), dir: b[0] > a[0] ? '+x' : b[0] < a[0] ? '-x' : b[1] > a[1] ? '+y' : '-y' };
      });
      return { tramos, total: tramos.reduce((n, t) => n + t.largo, 0) };
    });
    const ubicar = () => {
      const { tramos, total } = rutas[viaje.ruta];
      let resto = viaje.d;
      const t = tramos.find((q) => resto <= q.largo || ((resto -= q.largo), false)) || tramos.at(-1);
      const k = Math.min(1, resto / t.largo);
      const borde = Math.min(viaje.d, total - viaje.d);
      poner(t.a[0] + (t.b[0] - t.a[0]) * k, t.a[1] + (t.b[1] - t.a[1]) * k, t.dir, Math.max(0, Math.min(1, borde / 0.7)));
    };
    if (quieto) viaje.d = 6.2;
    ubicar();
    viaje.avanzar = (dt) => {
      viaje.d += dt * 2.1;
      if (viaje.d >= rutas[viaje.ruta].total) { viaje.d = 0; viaje.ruta = (viaje.ruta + 1) % rutas.length; }
      ubicar();
    };
  }

  // El viaje del auto sobrevive al cambio de tema, que vuelve a dibujar la cuadra
  const viaje = { ruta: 0, d: 0, avanzar: null };
  function manejar(caja0) {
    if (quieto) return;
    let id = 0, antes = 0, visible = true;
    const cuadro = (ahora) => {
      viaje.avanzar(Math.min((ahora - (antes || ahora)) / 1000, 0.05));
      antes = ahora;
      id = requestAnimationFrame(cuadro);
    };
    const revisar = () => {
      const andar = visible && !document.hidden;
      if (andar && !id) { antes = 0; id = requestAnimationFrame(cuadro); }
      if (!andar) { cancelAnimationFrame(id); id = 0; }
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; revisar(); }).observe(caja0);
    document.addEventListener('visibilitychange', revisar);
    revisar();
  }

  // Reparación: la notebook desarmada
  function notebook(caja0) {
    const svg = el('svg', { viewBox: '0 0 580 560', 'aria-hidden': 'true' }, caja0);
    const { P, plano, caja } = lapiz(40, 150, 330);
    const W = 5, D = 3.6;
    const capas = [];
    const capa = (sube, dibujar, nombre) => {
      const g = el('g', { class: 'capa' }, svg);
      capas.push({ g, cerrada: 120 + capas.length * 9, abierta: sube });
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
    // Se desarma a medida que bajás. p = 0 cerrada, 1 desarmada
    const abrir = (p) => {
      capas.forEach((c) => c.g.style.setProperty('--sube', `${-(c.cerrada + (c.abierta - c.cerrada) * p)}px`));
      caja0.classList.toggle('abierta', p > 0.85);
    };
    if (quieto) return abrir(1);
    abrir(0);
    let pedido = 0;
    const medir = () => {
      pedido = 0;
      const r = caja0.getBoundingClientRect();
      const centro = r.top + r.height / 2;
      // Termina de abrirse con el dibujo entero a la vista, debajo del menú fijo
      const fin = Math.max(innerHeight * 0.42, 84 + r.height * 0.5);
      const inicio = Math.max(innerHeight * 0.9, fin + 150);
      abrir(Math.max(0, Math.min(1, (inicio - centro) / (inicio - fin))));
    };
    const alMover = () => { pedido ||= requestAnimationFrame(medir); };
    addEventListener('scroll', alMover, { passive: true });
    addEventListener('resize', alMover);
    // Dentro de un marco que muestra la página entera no hay scroll: ahí se abre cuando queda a la vista
    new IntersectionObserver(([e]) => {
      if (document.documentElement.scrollHeight > innerHeight + 4) return alMover();
      caja0.classList.add('sin-scroll');
      setTimeout(() => abrir(e.intersectionRatio > 0.9 ? 1 : 0), 500);
    }, { threshold: [0, 0.5, 0.92] }).observe(caja0);
  }

  // Cobertura: una notebook con alguien del otro lado
  function remoto(caja0) {
    const svg = el('svg', { viewBox: '22 -14 142 146', 'aria-hidden': 'true' }, caja0);
    const { P, plano, caja, cara } = lapiz(38, 78, 52);
    caja(svg, 0, 0, 0, 2.4, 1.6, 0.12, '#a9bccd', '#dfe8ef');
    for (let f = 0; f < 3; f++) for (let i = 0; i < 7; i++) plano(svg, 0.2 + i * 0.29, 0.3 + f * 0.27, 0.23, 0.2, 0.13, '#16406b');
    plano(svg, 0.8, 1.18, 0.8, 0.3, 0.13, '#c3d1dc');
    caja(svg, 0, -0.1, 0.12, 2.4, 0.1, 1.5, '#16304d');
    cara(svg, 'y', 0.01, 0.12, 2.28, 0.24, 1.5, '#4aa3e8');
    cara(svg, 'y', 0.02, 0.26, 1.02, 0.56, 1.32, '#d6eefd');
    const [x, y] = P(0.64, 0.03, 1.06);
    el('ellipse', { cx: x, cy: y, rx: 5.5, ry: 6.5, fill: '#235488' }, svg);
    cara(svg, 'y', 0.03, 0.42, 0.86, 0.56, 0.84, '#235488');
    [0.9, 0.6, 0.75].forEach((l, i) => cara(svg, 'y', 0.02, 1.2, 1.2 + l, 1.18 - i * 0.24, 1.27 - i * 0.24, '#ffffff'));
  }
  remoto(document.querySelector('[data-dibujo="remoto"]'));

  const [cuadra, compu] = ['ciudad', 'notebook'].map((n) => document.querySelector(`[data-escena="${n}"]`));
  ciudad(cuadra);
  notebook(compu);
  manejar(cuadra);
  // site.js avisa cuando cambia el tema
  document.addEventListener('tema', () => ciudad(cuadra));
})();
