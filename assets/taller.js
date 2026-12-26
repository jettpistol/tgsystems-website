// El taller de TG Systems: escena isométrica en píxeles, dibujada en código.
// Cada objeto es un conjunto de cajas 3D con nombre, y cada píxel guarda su profundidad:
// qué tapa a qué sale de la geometría, no del orden en que se dibuja.
(() => {
  const raiz = document.querySelector('[data-taller]');
  if (!raiz) return;
  const W = 520, H = 392, OX = 260, OY = 126, L = 250, ALTO = 108;
  const lienzo = raiz.querySelector('canvas');
  const TINTA = '#081322';
  const PISO = 0, PARED = 1, HUECO = 2; // de 3 en adelante, objetos

  // ── Motor: color, profundidad y dueño de cada píxel ────────
  const P = (x, y, z = 0) => [OX + x - y, OY + (x + y) / 2 - z];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mezcla = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const luz = (c, t) => mezcla(c, '#ffffff', t), sombra = (c, t) => mezcla(c, TINTA, t);
  const paleta = {}, empaque = (c) => (paleta[c] ??= (([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0)(rgb(c)));
  const col = new Uint32Array(W * H), dep = new Float32Array(W * H), ide = new Int16Array(W * H);
  let duenio = PARED, alfa = 1, solo = -1;
  const pinta = (i, c, d) => {
    if (d < dep[i] - 0.05 || (solo >= 0 && ide[i] !== solo)) return false;
    if (alfa < 1) { const v = col[i], m = (s) => Math.round(((v >> s) & 255) * (1 - alfa) + ((c >> s) & 255) * alfa); col[i] = ((255 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)) >>> 0; return true; }
    col[i] = c; dep[i] = d; if (solo < 0) ide[i] = duenio;
    return true;
  };
  // Polígono sobre un plano x, y o z constante. Más profundidad = más cerca de quien mira.
  const poli = (pts, c, eje, k) => {
    const tono = empaque(c), ys = pts.map((p) => p[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(H - 1, Math.max(...ys)); y++) {
      const m = y + 0.5, v = m - OY, xs = [];
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= m) !== (b[1] <= m)) xs.push(a[0] + ((m - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const d = Math.round(xs[i]), h = Math.max(d + 1, Math.round(xs[i + 1]));
        for (let x = Math.max(0, d); x < Math.min(W, h); x++) {
          const u = x + 0.5 - OX, s = eje === 'z' ? 2 * (v + k) : eje === 'b' ? k : eje === 'y' ? u + 2 * k : 2 * k - u;
          pinta(y * W + x, tono, eje === 'z' ? s + k : s * 1.5 - v);
        }
      }
    }
  };
  const techo = (x, y, z, w, d, c) => poli([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)], c, 'z', z);
  const carY = (y, x0, x1, z0, z1, c) => poli([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], c, 'y', y); // mira a la izquierda
  const carX = (x, y0, y1, z0, z1, c) => poli([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], c, 'x', x); // mira a la derecha
  const punto = (x, y, z, c, w = 1, h = 1) => { const [a, b] = P(x, y, z).map(Math.round), t = empaque(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (a + i >= 0 && a + i < W && b + j >= 0 && b + j < H) pinta((b + j) * W + a + i, t, x + y + z + (duenio === PISO ? 4 : 1)); };
  // Registro de objetos: nombre y cajas, para el dibujo, los caminos y las revisiones
  let cosas = [], nombres = [], actual = null;
  const objeto = (nombre, dibujar) => {
    const antes = [actual, duenio];
    actual = { nombre, id: 3 + cosas.length, dentro: antes[0], cajas: [] };
    cosas.push(actual); nombres[actual.id] = nombre; duenio = actual.id;
    dibujar(); [actual, duenio] = antes;
  };
  const caja = (x, y, z, w, d, h, c, t) => { if (actual) actual.cajas.push([x, y, z, x + w, y + d, z + h]); carY(y + d, x, x + w, z, z + h, c); carX(x + w, y, y + d, z, z + h, sombra(c, 0.32)); techo(x, y, z + h, w, d, t || luz(c, 0.2)); };
  const hoja = (nombre, x, y, z, w, d, c) => objeto(nombre, () => { actual.cajas.push([x, y, z, x + w, y + d, z + 0.3]); actual.plano = true; techo(x, y, z + 0.3, w, d, c); });
  // Borde oscuro de un píxel alrededor de lo que está más cerca
  const contorno = (x0, y0, x1, y1, vale) => {
    const marcas = [], t = empaque(TINTA);
    for (let y = Math.max(1, y0); y < Math.min(H - 1, y1); y++) for (let x = Math.max(1, x0); x < Math.min(W - 1, x1); x++) {
      const i = y * W + x;
      for (const n of [i - 1, i + 1, i - W, i + W]) if (ide[n] !== ide[i] && vale(ide[n]) && (ide[i] < 3 ? dep[n] > dep[i] - 8 : dep[n] > dep[i] + 4)) { marcas.push(i); break; }
    }
    marcas.forEach((i) => { col[i] = t; });
  };
  let semilla = 77;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const cables = [];
  const cable = (pts, c) => {
    const r = []; r.tono = empaque(c); cables.push(r);
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, q, e] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]];
      for (let t = 0; t < 1; t += 0.012) {
        const f = (k) => 0.5 * (2 * b[k] + (q[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * q[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * q[k] + e[k]) * t ** 3);
        r.push([f(0), f(1)]);
      }
    }
    r.forEach(([x, y]) => punto(x, y, -1, sombra('#3a5068', 0.5), 2, 1)); r.forEach(([x, y]) => punto(x, y, 0, c, 2, 1));
  };
  const nuevo = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

  // ── Cuarto ─────────────────────────────────────────────────
  const LETRAS = { T: '11111 00100 00100 00100 00100 00100 00100', G: '01110 10001 10000 10111 10001 10001 01110', S: '01111 10000 10000 01110 00001 00001 11110', Y: '10001 10001 01010 00100 00100 00100 00100', E: '11111 10000 10000 11110 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001' };
  const MADERA = '#b98352', AZUL = '#235488', LUZ = '#ffc94f', CELESTE = '#7cc4ff', VERDE = '#6fe0a0', ROJO = '#ff6f61', ACERO = '#c9d6e1';
  const PUERTA = [214, 240, 60];
  const cuarto = () => {
    duenio = PARED;
    carX(0, 0, L, 0, ALTO, '#1d3a5c'); carY(0, 0, L, 0, ALTO, '#25507e');
    for (let z = 0, i = 0; z < ALTO; z += 9, i++) for (let x = i % 2 ? -10 : 0; x < L; x += 20) carY(0, Math.max(0, x + 0.6), Math.min(L, x + 19.4), z + 0.8, z + 8.2, ['#285788', '#22496f', '#2a5b8f', '#254f7b'][Math.floor(azar() * 4)]);
    carX(0, 0, L, 0, 6, '#11273f'); carY(0, 0, L, 0, 6, '#143050');
    poli([P(0, 0, ALTO), P(L, 0, ALTO), P(L, -6, ALTO), P(-6, -6, ALTO), P(-6, L, ALTO), P(0, L, ALTO)], '#6d9cc9', 'z', ALTO);
    carY(L, 0, L, -10, 0, '#0f2238'); carX(L, 0, L, -10, 0, '#0a1829');
    // cartel
    let x = 14;
    const letra = (l, t, z, c) => { LETRAS[l].split(' ').forEach((fila, r) => [...fila].forEach((b, k) => +b && carY(0, x + k * t, x + (k + 1) * t, z - (r + 1) * t, z - r * t, c))); x += 6 * t; };
    letra('T', 3, 89, '#ffffff'); letra('G', 3, 89, '#ffffff'); x = 14;
    [...'SYSTEMS'].forEach((l) => letra(l, 2, 64, CELESTE));
    // piso: madera en la oficina, baldosa en el taller
    duenio = PISO;
    techo(0, 0, 0, 120, L, '#5b4137');
    for (let a = 0; a < 120; a += 10) { let y = -((a * 7) % 45); while (y < L) { const p = Math.max(0, y), b = Math.min(L, y + 44); if (b > p) techo(a + 0.5, p + 0.5, 0, 9.2, b - p - 1, ['#6a4a3c', '#654638', '#704f40'][Math.floor(azar() * 3)]); y += 45; } }
    techo(120, 0, 0, L - 120, L, '#2f4256');
    for (let a = 122; a < L; a += 16) for (let y = 0; y < L; y += 16) techo(a + 0.5, y + 0.5, 0, Math.min(15, L - a - 0.5), Math.min(15, L - y - 0.5), ['#3a5068', '#374c63', '#3e556e'][Math.floor(azar() * 3)]);
    for (let y = 0; y < L; y += 10) techo(118, y, 0, 4, 5, LUZ), techo(118, y + 5, 0, 4, 5, '#1c2733');
    techo(50, 162, 0, 64, 70, '#1c4470'); techo(53, 165, 0, 58, 64, '#2e6399'); techo(56, 168, 0, 52, 58, '#275a8e');
    techo(142, 113, 0, 66, 15, '#2b6a86'); techo(143, 114, 0, 64, 13, '#327a99');
    techo(140, 162, 0, 54, 12, '#2b6a86'); techo(141, 163, 0, 52, 10, '#327a99');
    // puerta: un hueco real en la pared, con pasillo detrás
    const [a, b, h] = PUERTA; duenio = HUECO;
    const tapa = [P(0, a, 0), P(0, b, 0), P(0, b, h), P(0, a, h)]; poli(tapa, TINTA, 'x', 0);
    for (let i = 0; i < ide.length; i++) if (ide[i] === HUECO) dep[i] = -1e6;
    solo = HUECO; carX(-26, a - 40, b + 40, 0, 90, '#3a6a9c'); carX(-26, a - 40, b + 40, 0, 6, '#2a5480'); carY(a - 14, -26, 0, 0, 90, '#315d8c'); techo(-26, a - 40, 0, 26, 90, '#7d5c4a'); solo = -1;
  };

  // ── Piezas ─────────────────────────────────────────────────
  const mesa = (x, y, w, d, h, c = MADERA) => {
    [[x + 1, y + 1], [x + w - 4, y + 1], [x + 1, y + d - 4], [x + w - 4, y + d - 4]].forEach(([a, b]) => caja(a, b, 0, 3, 3, h - 3, '#4c6175'));
    caja(x, y, h - 3, w, d, 3, sombra(c, 0.12), luz(c, 0.12));
  };
  const monY = (n, x, y, z, w = 20, h = 13) => objeto('monitor ' + n, () => { caja(x + w / 2 - 4, y - 1, z, 8, 5, 1, '#1c2b3b'); caja(x + w / 2 - 1, y, z + 1, 2, 1, 4, '#1c2b3b'); caja(x, y, z + 4, w, 2, h, '#16222f'); carY(y + 2, x + 1.2, x + w - 1.2, z + 5.2, z + h + 2.8, '#123456'); });
  const monX = (n, x, y, z, w = 20, h = 13) => objeto('monitor ' + n, () => { caja(x - 1, y + w / 2 - 4, z, 5, 8, 1, '#1c2b3b'); caja(x, y + w / 2 - 1, z + 1, 1, 2, 4, '#1c2b3b'); caja(x, y, z + 4, 2, w, h, '#16222f'); carX(x + 2, y + 1.2, y + w - 1.2, z + 5.2, z + h + 2.8, '#123456'); });
  const torre = (n, x, y, z, c = '#2b3a49') => objeto('PC ' + n, () => { caja(x, y, z, 8, 14, 16, c); carY(y + 14, x + 1.5, x + 6.5, z + 11, z + 13, '#8fa3b5'); carY(y + 14, x + 1.5, x + 6.5, z + 8, z + 9, sombra(c, 0.3)); punto(x + 5, y + 14, z + 5, VERDE, 2, 1); });
  const abierta = (n, x, y, z) => objeto('PC ' + n, () => { // gabinete acostado, sin tapa
    caja(x, y, z, 20, 15, 5, '#4b80b6', '#16304d'); techo(x + 2, y + 2, z + 5, 11, 11, '#3f8465'); caja(x + 4, y + 4, z + 5, 4, 4, 2, ACERO); caja(x + 10, y + 3, z + 5, 1, 8, 2, LUZ); caja(x + 12, y + 3, z + 5, 1, 8, 2, CELESTE); caja(x + 14, y + 2, z + 5, 5, 5, 2, '#c2694a');
  });
  const compuY = (n, x, y, z, pant = '#a9b9c7') => objeto('notebook ' + n, () => { caja(x, y + 1, z, 13, 9, 1, '#8fa3b5', '#5b6f82'); caja(x, y, z, 13, 1, 10, '#8fa3b5'); carY(y + 1, x + 1, x + 12, z + 2, z + 9, pant === '#a9b9c7' ? '#16304d' : pant); });
  const taza = (n, x, y, z, c = '#ffffff') => objeto('taza ' + n, () => caja(x, y, z, 3, 3, 4, c, '#3b2417'));
  const carton = (n, x, y, z, w, d, h) => objeto('caja ' + n, () => { caja(x, y, z, w, d, h, '#a8794c'); techo(x + w / 2 - 1.5, y, z + h, 3, d, '#e2c79f'); carY(y + d, x + w / 2 - 1.5, x + w / 2 + 1.5, z + h - 3, z + h, '#e2c79f'); carY(y + d, x + 1.5, x + 5, z + 1.5, z + 4.5, '#ffffff'); });
  const planta = (n, x, y, a = 1) => objeto('planta ' + n, () => {
    caja(x - 5, y - 5, 0, 10, 10, 11, '#d7e2ea', '#3b2417');
    for (let i = 0; i < 13; i++) { const k = (i / 12) * 2 - 1; for (let t = 0; t < 1; t += 0.05) punto(x + k * 8.5 * t * a, y - k * 8.5 * t * a, 11 + (26 - Math.abs(k) * 12) * a * Math.sin(t * 2.1), ['#3f8465', '#57a37d', '#2f6a50'][i % 3], 2, 2); }
  });
  const silla = (n, x, y) => objeto('silla ' + n, () => { caja(x - 4, y - 4, 0, 8, 8, 2, '#1f2d3b'); caja(x - 1, y - 1, 2, 2, 2, 9, '#4c6175'); caja(x - 6, y - 6, 11, 12, 12, 3, '#4b80b6'); caja(x + 5, y - 5, 14, 2, 10, 15, '#3f73a8'); });

  // ── Dónde está cada cosa que se mueve ──────────────────────
  // Nada aparece ni desaparece: o está en un puesto, o en las manos de alguien, o salió por la puerta.
  const donde = { pc: 'isla', nb: 'banco', lap: 'escritorio', taza: 'mesada', nbLista: false, tarjeta: 0, silla: { sistemas: 0, ventas: 11 } }; // silla: cuánto está corrida hacia atrás
  const TARJETAS = [[43.5, 1], [43.5, 2]];

  const muebles = () => {
    // colgado de las paredes
    objeto('canaleta', () => { caja(0, 0, 99, 1.5, L, 3, ACERO); caja(1.5, 0, 99, L - 1.5, 1.5, 3, '#dfe8ef'); caja(229, 0, 80, 3, 1.5, 19, '#dfe8ef'); caja(0, 104, 90, 1.5, 2, 9, ACERO); });
    objeto('ventana', () => {
      caja(0, 142, 40, 1, 66, 50, TINTA);
      ['#1b2a55', '#2b3568', '#4a4279', '#7a4f83', '#b9647f', '#e58b6c'].forEach((c, i) => carX(1, 144, 206, 82 - i * 6, 88 - i * 6 + 0.5, c));
      carX(1, 144, 206, 42, 52, '#e58b6c');
      [[146, 9, 20, '#241f45'], [156, 8, 30, '#2b2550'], [166, 11, 14, '#1e1a3b'], [178, 8, 25, '#2b2550'], [187, 10, 18, '#241f45'], [198, 7, 27, '#1e1a3b']].forEach(([y, w, h, c]) => {
        carX(1, y, y + w, 42, 42 + h, c);
        for (let a = y + 1.5; a < y + w - 1; a += 3) for (let z = 45; z < 40 + h; z += 4) if (azar() > 0.45) carX(1, a, a + 1.4, z, z + 1.6, LUZ);
      });
      [150, 162, 173, 184, 196].forEach((y) => { for (let i = 0; i < 26; i++) punto(1, y + azar() * 11 - 3, 43 + azar() * 6, ['#6a55a8', '#8a74c9', '#523f8c'][i % 3], 2, 1); });
      [164, 185].forEach((y) => caja(1, y, 40, 1, 1.6, 50, '#16222f'));
      caja(1, 140, 37, 5, 70, 3, '#8fb0cf');
    });
    objeto('pizarra', () => {
      caja(0, 25, 18, 2, 50, 44, '#8fa3b5'); carX(2, 26.5, 73.5, 21.5, 60.5, '#e9f0f5'); caja(2, 34, 18, 4, 30, 2, ACERO); caja(3, 40, 20, 1, 6, 1, ROJO); caja(3, 49, 20, 1, 6, 1, AZUL);
      [28, 43.5, 59].forEach((y, c) => { carX(2, y, y + 13, 56, 59, ['#6a55a8', AZUL, '#3f8465'][c]); if (c) carX(2, y - 1.6, y - 1, 23, 59, '#b9c9d6'); });
      [[28, 0], [28, 1], [43.5, 0], [59, 0], [59, 1]].forEach(([y, k], i) => carX(2, y + 1, y + 12, 46 - k * 10, 53 - k * 10, [LUZ, CELESTE, '#c3b4f2', '#9fdcbc', LUZ][i]));
      const [y, k] = TARJETAS[donde.tarjeta]; carX(2, y + 1, y + 12, 46 - k * 10, 53 - k * 10, ROJO);
    });
    objeto('estante de módems', () => { caja(0, 82, 80, 11, 48, 2, MADERA); [86, 122].forEach((y) => caja(0, y, 75, 7, 2, 5, sombra(MADERA, 0.3))); });
    [86, 101, 116].forEach((y, i) => objeto('módem ' + (i + 1), () => { caja(2, y, 82, 7, 11, 4, ['#e9f0f5', '#1f2d3b', '#e9f0f5'][i]); [y + 1, y + 8].forEach((a) => caja(2, a, 86, 1.2, 1.2, 10, i === 1 ? '#4c6175' : ACERO)); }));
    objeto('punto de acceso izquierdo', () => { caja(0, 218, 86, 3, 18, 10, '#f4f8fb'); caja(0, 226, 96, 1.2, 2, 3, ACERO); carX(3, 226, 228, 90, 92, CELESTE); });
    objeto('punto de acceso derecho', () => { caja(103, 0, 86, 18, 3, 10, '#f4f8fb'); caja(111, 0, 96, 2, 1.2, 3, ACERO); carY(3, 111, 113, 90, 92, CELESTE); });
    objeto('marco de la puerta', () => { const [a, b, h] = PUERTA; caja(0, a - 3, 0, 2, 3, h + 3, '#8fb0cf'); caja(0, b, 0, 2, 3, h + 3, '#8fb0cf'); caja(0, a, h, 2, b - a, 3, '#8fb0cf'); });
    // tablero de herramientas: cada una con su volumen y su sombra
    objeto('tablero', () => { caja(138, 0, 46, 68, 2, 44, '#a8794c', '#c79a68'); for (let a = 142; a < 204; a += 4) for (let z = 50; z < 88; z += 4) punto(a, 2, z, '#7d5634'); });
    const herr = (n, sombras, f) => { sombras.forEach(([x0, x1, z0, z1]) => { duenio = cosas.find((o) => o.nombre === 'tablero').id; carY(2, x0 - 2, x1 - 2, z0 - 2, z1 - 2, '#6f4a2b'); }); objeto(n, f); };
    [[143, ROJO], [149, LUZ], [155, CELESTE]].forEach(([a, c], i) => herr('destornillador ' + (i + 1), [[a, a + 3, 76, 85], [a + 1, a + 2, 67 - i, 76]], () => { caja(a, 2, 76, 3, 3, 9, c); caja(a + 1, 3, 67 - i, 1, 1, 9 + i, '#e8eff5'); }));
    herr('llave', [[164, 167, 62, 78], [162, 169, 78, 85]], () => { caja(164, 2, 62, 3, 2, 16, ACERO); caja(162, 2, 78, 7, 2.5, 3, ACERO); caja(162, 2, 81, 2, 2.5, 4, ACERO); caja(167, 2, 81, 2, 2.5, 4, ACERO); });
    herr('martillo', [[178, 181, 61, 79], [174, 186, 79, 84]], () => { caja(178.5, 2.6, 61, 2.4, 2.4, 18, '#c2694a'); caja(174, 2, 79, 12, 4, 5, '#8b9cab'); });
    herr('pinza', [[190, 192, 62, 73], [196, 198, 62, 73], [191, 197, 73, 80]], () => { caja(190, 2, 62, 2.2, 2.6, 11, ROJO); caja(195.8, 2, 62, 2.2, 2.6, 11, ROJO); caja(191, 2, 73, 6, 2.6, 3, '#8b9cab'); caja(192.5, 2, 76, 3, 2.6, 5, ACERO); });
    [[142, '#2e6399'], [157, '#c2694a'], [172, '#3f8465'], [187, LUZ]].forEach(([a, c], i) => objeto('gaveta ' + (i + 1), () => { caja(a, 2, 49, 12, 7, 6, c, sombra(c, 0.6)); caja(a, 8, 55, 12, 1, 1, luz(c, 0.15)); }));

    planta('del fondo', 11, 11); planta('de la sala', 106, 240, 0.8);
    // café
    objeto('mesada', () => {
      caja(38, 3, 0, 58, 16, 27, '#9c6b41', MADERA);
      [40, 59, 78].forEach((x, k) => { carY(19, x, x + 16, 3, 24, '#4a3022'); for (let i = 0; i < 6; i++) if (k !== 1 || i < 3) carY(19, x + 1 + i * 2.4, x + 2.9 + i * 2.4, 3, 14 + ((i * 7) % 8), [AZUL, '#e9f0f5', LUZ, '#6a55a8', '#c2694a'][(i + k) % 5]); });
    });
    objeto('cafetera', () => { caja(56, 5, 27, 12, 9, 17, '#1f2d3b'); carY(14, 58, 66, 28, 35, '#0c1520'); carY(14, 58, 60, 39, 41, ROJO); });
    taza('servida', 60.5, 14.5, 27); taza('amarilla', 74, 7, 27, LUZ); taza('celeste', 80, 11, 27, CELESTE); if (donde.taza === 'mesada') taza('blanca', 87, 7, 27);
    // puestos de escritorio
    objeto('escritorio comercial', () => mesa(4, 84, 25, 44, 27)); monX('comercial', 9, 97, 27, 22); hoja('teclado comercial', 18, 100, 27, 6, 15, '#dfe8ef'); hoja('papeles comerciales', 14, 87, 27, 9, 7, '#ffffff'); taza('comercial', 20, 120, 27, LUZ);
    objeto('escritorio de sistemas', () => mesa(4, 148, 26, 58, 27)); monX('de sistemas 1', 9, 150, 27, 20); monX('de sistemas 2', 9, 172, 27, 20); hoja('teclado de sistemas', 19, 168, 27, 6, 17, '#dfe8ef'); hoja('mouse', 21, 187, 27, 4, 3, '#16222f'); taza('de sistemas', 20, 153, 27, CELESTE); torre('de sistemas', 11, 188, 0);
    if (donde.lap === 'escritorio') objeto('notebook de Taiel', () => { caja(12, 194, 27, 13, 10, 1.5, '#8fa3b5', '#b7c6d3'); });
    silla('comercial', 36 + Math.round(donde.silla.ventas), 106); silla('de sistemas', 37 + Math.round(donde.silla.sistemas), 177);
    // sala
    objeto('sillón', () => { const c = '#6a55a8'; caja(56, 168, 0, 54, 7, 27, c); caja(56, 175, 0, 6, 17, 18, c); caja(62, 175, 0, 42, 17, 11, sombra(c, 0.1), luz(c, 0.25)); techo(82.5, 175, 11, 1, 17, sombra(c, 0.3)); caja(104, 175, 0, 6, 17, 18, c); });
    objeto('almohadón', () => caja(93, 175, 11, 9, 4, 9, LUZ));
    objeto('mesa ratona', () => mesa(66, 208, 34, 15, 12)); hoja('revista', 71, 211, 12, 9, 7, '#ffffff'); taza('de la sala', 88, 212, 12, CELESTE);
    objeto('lámpara', () => { caja(114, 152, 0, 7, 7, 2, '#8b9cab'); caja(117, 155, 2, 1, 1, 44, ACERO); actual.cajas.push([112, 150, 44, 123, 161, 58]); const [a, b] = P(117.5, 155.5, 58); poli([[a - 5, b], [a + 5, b], [a + 11, b + 15], [a - 11, b + 15]], '#ffe3a1', 'b', 282); poli([[a - 5, b], [a - 1, b], [a - 3, b + 15], [a - 11, b + 15]], '#fff3cf', 'b', 282); });
    // banco de pruebas
    objeto('banco de pruebas', () => mesa(128, 3, 80, 25, 28, '#8fa3b5')); torre('de repuesto 1', 134, 9, 0, '#3a4b5c'); torre('de repuesto 2', 146, 9, 0); torre('de repuesto 3', 158, 9, 0, ACERO);
    monY('de pruebas 1', 131, 7, 28, 20, 13); monY('de pruebas 2', 153, 7, 28, 20); hoja('teclado de pruebas', 134, 17, 28, 15, 5, '#dfe8ef');
    objeto('soldador', () => { caja(154, 15, 28, 7, 5, 6, '#c2694a'); caja(157, 20, 28, 1.4, 7, 1.4, '#e8eff5'); });
    if (donde.pc === 'prueba') torre('del cliente', 176, 9, 28, '#4b80b6');
    objeto('rack', () => {
      caja(216, 5, 0, 30, 28, 78, '#1a2938', '#33475a'); carY(33, 218, 244, 4, 75, '#0c1622');
      for (let i = 0; i < 8; i++) { carY(33, 219, 243, 6 + i * 8.6, 12.5 + i * 8.6, i % 3 === 1 ? '#3a4f63' : '#27394a'); for (let k = 0; k < 6; k++) punto(232 + k * 1.9, 33, 10 + i * 8.6, '#0c1622', 1, 2); }
      [[LUZ, 0], [CELESTE, 2], [ROJO, 4]].forEach(([c, o]) => { for (let z = 14; z < 66; z++) punto(238 + o + Math.sin(z / 9 + o) * 1.6, 33, z, c); });
    });
    objeto('tarima de monitores', () => caja(222, 62, 0, 24, 26, 4, MADERA));
    objeto('monitor viejo', () => { caja(224, 64, 4, 18, 20, 15, '#cfc9b4'); carY(84, 226, 240, 6, 17, '#3c5a55'); carY(84, 227, 232, 13, 16, '#6d8f88'); });
    objeto('monitor apilado 1', () => { caja(226, 66, 19, 15, 3, 12, '#1f2d3b'); carY(69, 227, 240, 20, 30, '#0f1c28'); }); objeto('monitor apilado 2', () => { caja(226, 74, 19, 15, 3, 12, '#2b3a49'); carY(77, 227.2, 239.8, 20.2, 29.8, '#10202f'); });
    // isla de armado
    objeto('isla de armado', () => { mesa(140, 80, 72, 31, 27); techo(146, 83, 27, 44, 25, '#327a99'); }); torre('de repuesto 4', 147, 89, 0, ACERO); carton('de repuestos', 184, 88, 0, 16, 14, 11);
    objeto('organizador', () => { caja(195, 83, 27, 14, 9, 7, ROJO); [0, 1, 2].forEach((i) => carY(92, 196 + i * 4.4, 199.4 + i * 4.4, 28, 33, ['#ffe3a1', ACERO, CELESTE][i])); });
    objeto('placa', () => { caja(196, 97, 27, 10, 9, 1.5, '#2f6a50', '#3f8465'); caja(198, 99, 28.5, 3, 3, 1.5, '#1f2d3b'); caja(203, 98, 28.5, 1, 6, 1.5, LUZ); });
    objeto('destornillador de mesa', () => { caja(174, 102, 27, 8, 2.2, 2.2, LUZ); caja(182, 102.6, 27, 6, 1, 1, '#e8eff5'); }); objeto('memoria 1', () => caja(176, 86, 27, 9, 2, 1.5, '#3f8465')); objeto('memoria 2', () => caja(176, 91, 27, 9, 2, 1.5, '#3f8465'));
    if (donde.pc === 'isla') abierta('del cliente', 151, 85, 27);
    // banco de notebooks
    objeto('banco de notebooks', () => mesa(138, 178, 58, 24, 26)); compuY('de repuesto 1', 142, 183, 26); compuY('de repuesto 2', 179, 183, 26); taza('del banco', 173.5, 195, 26, LUZ); carton('de cargadores', 144, 183, 0, 14, 12, 10);
    if (donde.nb === 'banco') objeto('notebook del cliente', () => { caja(158, 183, 26, 14, 10, 2, '#4b80b6', donde.nbLista ? '#6b9bcc' : '#3f8465'); if (!donde.nbLista) { caja(160, 185, 28, 5, 5, 0.8, '#1f2d3b'); caja(167, 185, 28, 3, 6, 0.8, LUZ); } });
    objeto('caja de herramientas', () => { caja(214, 98, 0, 14, 9, 8, ROJO); caja(219, 102, 8, 5, 1, 3, '#1f2d3b'); });
    // equipos que entran y equipos listos
    objeto('tarima de entrada', () => caja(222, 122, 0, 24, 32, 4, MADERA)); torre('en espera 1', 236, 123.5, 4, ACERO); torre('en espera 2', 224, 139.5, 4); carton('en espera', 234, 141, 4, 11, 11, 9);
    if (donde.pc === 'entrada') torre('del cliente', 224, 123.5, 4, '#4b80b6');
    objeto('mesa de entregas', () => mesa(222, 188, 24, 36, 18)); carton('de entregas', 227, 194, 0, 14, 24, 9); torre('lista 1', 236, 190, 18, ACERO); torre('lista 2', 236, 207, 18);
    if (donde.pc === 'listos') torre('del cliente', 225, 198, 18, '#4b80b6');
    carton('grande', 124, 216, 0, 20, 20, 15); carton('chica', 126, 218, 15, 13, 13, 9);
  };
  const suelto = () => { // cables, rollos y tornillos, siempre sobre el piso libre
    duenio = PISO; cables.length = 0;
    cable([[222, 35], [214, 50], [190, 56], [150, 50], [131, 66], [130, 120], [134, 160], [137, 180]], LUZ);
    cable([[219, 35], [200, 44], [120, 46], [100, 60], [70, 72], [46, 80], [30, 80], [16, 92]], VERDE);
    cable([[219, 109], [212, 121], [201, 134], [184, 138], [172, 130]], ROJO);
    cable([[226, 35], [218, 52], [217, 76], [215, 92]], '#4aa3e8');
    [[206, 152, LUZ], [130, 146, CELESTE], [152, 214, ROJO]].forEach(([x, y, c]) => { for (let r = 4; r < 8; r += 1.6) for (let a = 0; a < 6.3; a += 0.12) punto(x + Math.cos(a) * r, y + Math.sin(a) * r, 0, c, 2, 1); });
    for (let i = 0; i < 70; i++) { const b = i % 3; punto([146, 158, 134][b] + azar() * [62, 56, 70][b], [115, 206, 32][b] + azar() * [22, 12, 20][b], 0, ['#e8eff5', '#aebdca', LUZ][i % 3], i % 4 ? 1 : 2, 1); }
  };

  // ── Horneado del cuarto: se rehace sólo cuando algo cambia de lugar ──
  let base = null, clave = '';
  const hornear = () => {
    semilla = 77; cosas = []; nombres = ['piso', 'pared', 'hueco']; actual = null; alfa = 1;
    col.fill(0); dep.fill(-1e6); ide.fill(-1);
    cuarto(); suelto(); muebles();
    // sombra de apoyo en el piso
    const s = new Uint8Array(L * L);
    cosas.forEach((o) => o.cajas.forEach((b) => { if (b[2] > 0.5) return; for (let y = Math.max(0, Math.floor(b[1] - 2)); y < Math.min(L, b[4] + 4); y++) for (let x = Math.max(0, Math.floor(b[0] - 2)); x < Math.min(L, b[3] + 3); x++) s[y * L + x] = 1; }));
    alfa = 0.3; const t = empaque(TINTA);
    for (let i = 0; i < ide.length; i++) if (ide[i] === PISO) { const u = (i % W) + 0.5 - OX, v = Math.floor(i / W) + 0.5 - OY, x = Math.floor(v + u / 2), y = Math.floor(v - u / 2); if (x >= 0 && y >= 0 && x < L && y < L && s[y * L + x]) pinta(i, t, 1e9); }
    alfa = 1;
    contorno(0, 0, W, H, (n) => n > 2 && !cosas[n - 3].plano);
    base = [col.slice(), dep.slice(), ide.slice()];
  };
  const alDia = () => { const k = JSON.stringify({ ...donde, silla: Object.values(donde.silla).map(Math.round) }); if (k !== clave) { clave = k; hornear(); } else { col.set(base[0]); dep.set(base[1]); ide.set(base[2]); } };
  alDia();

  // ── Caminos ────────────────────────────────────────────────
  const N = L / 5, centro = (k) => [(k % N) * 5 + 2.5, Math.floor(k / N) * 5 + 2.5];
  // las sillas ocupan el piso tanto arrimadas como corridas
  const solidas = [[30, 100, 0, 43, 112, 30], [31, 171, 0, 44, 183, 30], [41, 100, 0, 54, 112, 30], [42, 171, 0, 55, 183, 30], ...cosas.filter((o) => !o.nombre.startsWith('silla')).flatMap((o) => o.cajas).filter((b) => b[2] < 42 && b[5] > 1)];
  const libre = Array.from({ length: N * N }, (_, k) => { const [x, y] = centro(k); return x > 6 && y > 6 && x < L - 5 && y < L - 5 && !solidas.some((b) => x > b[0] - 4.4 && x < b[3] + 4.4 && y > b[1] - 4.4 && y < b[4] + 4.4); });
  const celda = (x, y) => { let m = 1e9, r = 0; libre.forEach((ok, k) => { if (!ok) return; const c = centro(k), d = Math.hypot(c[0] - x, c[1] - y); if (d < m) { m = d; r = k; } }); return r; };
  // ── Puestos y jornadas ─────────────────────────────────────
  const PUESTOS = {
    sistemas: { p: [37, 177], mira: '-x', pose: 'sentado', asiento: 14, va: [37, 162] }, ventas: { p: [36, 106], mira: '-x', pose: 'sentado', asiento: 14, va: [36, 122] },
    tablero: { p: [13, 46], mira: '-x', pose: 'arriba' }, cafe: { p: [76, 28], mira: '-y', pose: 'taza' },
    wifi: { p: [112, 16], mira: '-y', pose: 'arriba' }, rack: { p: [230, 42], mira: '-y', pose: 'manos' },
    prueba: { p: [166, 37], mira: '-y', pose: 'manos' }, isla: { p: [164, 71], mira: '+y', pose: 'destornillador' },
    notebooks: { p: [166, 169], mira: '+y', pose: 'destornillador' }, banco: { p: [150, 169], mira: '+y', pose: 'manos' }, entrada: { p: [213, 132], mira: '+x', pose: 'manos' },
    listos: { p: [213, 206], mira: '+x', pose: 'manos' }, sillon: { p: [74, 185], mira: '+y', pose: 'sillon', asiento: 11, va: [74, 197.5] },
    llamada: { p: [62, 136], mira: '+y', pose: 'telefono' }, llamada2: { p: [84, 66], mira: '+x', pose: 'telefono' }, piso: { p: [186, 121], mira: '-y', pose: 'manos' },
    monitores: { p: [213, 76], mira: '+x', pose: 'destornillador' }, puerta: { p: [-13, 200], mira: '-y', pose: 'manos', va: [12, 230], via: [[-13, 228]] },
  };
  // deja: qué apoya al llegar. toma: qué se lleva al irse. si: cuándo tiene sentido hacerlo.
  const T = (puesto, seg, dice, o = {}) => ({ puesto, seg, dice, ...o });
  const GENTE = {
    taiel: { piel: '#e3ad87', pelo: '#1d1a20', ropa: '#2e6399', panta: '#27313d', zapa: '#e9f0f5', cejas: 1, agenda: [
      T('sistemas', 11, 'configura cuentas de Microsoft 365', { toma: 'lap', si: () => donde.lap === 'escritorio' }), T('rack', 9, 'revisa el rack y las copias de seguridad'), T('wifi', 7, 'ajusta el punto de acceso Wi-Fi'),
      T('sistemas', 7, 'revisa permisos y accesos', { deja: 'lap', en: 'escritorio' }), T('cafe', 6, 'toma un café'),
      T('notebooks', 10, 'cambia el disco de una notebook', { si: () => donde.nb === 'banco' && !donde.nbLista, fin: () => { donde.nbLista = true; } })] },
    nico: { piel: '#c98f66', pelo: '#3a2418', ropa: '#c2694a', panta: '#2e4a66', zapa: '#4a3022', gorra: '#b3362b', barba: 1, agenda: [
      T('puerta', 2, 'sale a recibir una PC', { toma: 'pc', si: () => donde.pc === 'fuera' }), T('entrada', 4, 'anota los datos de la PC que llegó', { deja: 'pc', toma: 'pc', si: (q) => q.lleva === 'pc' }),
      T('isla', 12, 'arma una PC en la mesa de trabajo', { deja: 'pc', toma: 'pc', si: (q) => q.lleva === 'pc' }), T('prueba', 9, 'prueba la PC en el banco', { deja: 'pc', toma: 'pc', si: (q) => q.lleva === 'pc' }),
      T('listos', 3, 'deja la PC lista para entregar', { deja: 'pc', si: (q) => q.lleva === 'pc' }), T('cafe', 6, 'toma un café'), T('piso', 5, 'busca un tornillo que se le cayó'), T('monitores', 7, 'revisa un monitor')] },
    juako: { piel: '#efc4a0', pelo: '#6b3f22', ropa: '#6a55a8', panta: '#7d8f9f', zapa: '#16304d', largo: 1, agenda: [
      T('llamada', 8, 'atiende una consulta por teléfono'), T('tablero', 7, 'anota una visita en el tablero', { fin: () => { donde.tarjeta = (donde.tarjeta + 1) % 2; } }), T('ventas', 10, 'prepara un presupuesto'),
      T('listos', 3, 'retira una PC lista', { toma: 'pc', si: () => donde.pc === 'listos' }), T('puerta', 2, 'entrega la PC', { deja: 'pc', en: 'fuera', si: (q) => q.lleva === 'pc' }),
      T('puerta', 2, 'recibe una notebook', { toma: 'nb', si: () => donde.nb === 'fuera' }), T('banco', 3, 'deja la notebook en el banco', { deja: 'nb', si: (q) => q.lleva === 'nb', al: () => { donde.nbLista = false; } }),
      T('sillon', 9, 'coordina visitas desde el sillón'), T('llamada2', 7, 'confirma una visita por teléfono'),
      T('banco', 3, 'retira la notebook lista', { toma: 'nb', si: () => donde.nb === 'banco' && donde.nbLista }), T('puerta', 2, 'entrega la notebook', { deja: 'nb', en: 'fuera', si: (q) => q.lleva === 'nb' })] },
  };

  // ── Personajes ─────────────────────────────────────────────
  // Cada píxel sabe a qué parte del cuerpo pertenece, para poder revisar que no falte ninguna.
  const PW = 46, PH = 58, AX = 14, AY = 9, guardados = {};
  const muneco = (id, atras, pose, paso, lleva) => {
    const k = [id, atras, pose, paso, lleva].join();
    if (guardados[k]) return guardados[k];
    const q = GENTE[id], px = new Uint32Array(PW * PH), parte = new Array(PW * PH).fill('');
    let que = '';
    const r = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = (y + j + AY) * PW + x + i + AX; px[n] = empaque(c); parte[n] = que; } };
    const con = (n, f) => { que = n; f(); que = ''; };
    const sentado = pose === 'sentado' || pose === 'sillon', Y = pose === 'camina' && paso % 2 ? 1 : 0, s = paso % 2, manga = sombra(q.ropa, 0.25), fondo = sombra(q.ropa, 0.42);
    // brazo A: el de atrás en pantalla (izquierda). brazo B: el que apunta hacia donde mira (derecha).
    const abajo = (n, x, c, d = 0) => con(n, () => { r(x + (d > 0 ? 1 : 0), Y + 13, 3, 5, c); r(x + d, Y + 17, 3, 4, c); r(x + d, Y + 21, 3, 2, q.piel); });
    const adelante = (n, dy, mano = 1) => con(n, () => { // antebrazo hacia el trabajo
      if (n === 'brazoA') { r(1, Y + 13, 3, 6, fondo); if (!atras) { r(2, Y + 18 + dy, 11, 3, fondo); r(13, Y + 18 + dy, 3, 2, q.piel); } else { r(2, Y + 18, 2, 2, fondo); r(15, Y + 20 + dy, 3, 2, q.piel); } }
      else { r(12, Y + 13, 3, 5, manga); r(13, Y + 16 + dy, 3, 3, manga); if (mano) r(16, Y + 16 + dy, 3, 2, q.piel); }
    });
    const enMano = (x, y) => {
      if (lleva === 'pc') { r(x, y - 9, 11, 15, '#4b80b6'); r(x, y - 9, 11, 2, '#6b9bcc'); r(x + 9, y - 7, 2, 13, '#335f8d'); r(x + 2, y - 5, 5, 2, '#8fa3b5'); r(x + 6, y + 1, 1, 1, VERDE); }
      if (lleva === 'nb') { r(x, y - 1, 12, 3, '#4b80b6'); r(x, y - 1, 12, 1, '#6b9bcc'); }
      if (lleva === 'lap') { r(x, y, 10, 2, '#b7c6d3'); r(x + 8, y - 8, 2, 8, '#8fa3b5'); r(x + 7, y - 7, 1, 6, CELESTE); }
    };
    const brazos = () => {
      if (lleva && pose !== 'arriba') { // carga con las dos manos
        adelante('brazoA', 0); enMano(14, Y + 18);
        con('brazoB', () => { r(12, Y + 13, 3, 5, manga); r(13, Y + 17, 4, 3, manga); r(17, Y + 18, 3, 2, q.piel); });
        con('brazoA', () => r(14, Y + 21 + (lleva === 'pc' ? 2 : 0), 3, 2, q.piel));
        return;
      }
      if (pose === 'telefono') {
        con('brazoB', () => { r(12, Y + 13, 3, 5, manga); r(13, Y + 17 - s * 2, 4, 3, manga); r(17, Y + 16 - s * 3, 2, 3, q.piel); });
        con('brazoA', () => { r(0, Y + 13, 4, 4, fondo); r(0, Y + 10, 3, 4, fondo); r(1, Y + 7, 3, 3, q.piel); }); r(2, Y + 4, 2, 6, '#10202f');
        if (s) { r(-1, Y + 4, 1, 3, VERDE); r(-3, Y + 3, 1, 5, VERDE); }
      } else if (pose === 'taza') {
        abajo('brazoA', 1, fondo); const a = paso % 4 === 3 ? 5 : 0;
        con('brazoB', () => { r(12, Y + 13, 3, 5, manga); r(13, Y + 16 - a, 3, 4, manga); r(16, Y + 15 - a, 2, 3, q.piel); }); r(17, Y + 11 - a, 4, 5, '#ffffff'); r(17, Y + 11 - a, 4, 1, '#3b2417');
      } else if (pose === 'arriba') {
        con('brazoA', () => { r(1, Y + 13, 3, 8, fondo); r(1, Y + 21, 3, 2, q.piel); }); if (lleva) { r(-3, Y + 19, 4, 9, '#8fa3b5'); r(-3, Y + 19, 1, 9, '#b7c6d3'); }
        con('brazoB', () => { r(12, Y + 11, 3, 6, manga); r(14, Y + 6, 3, 7, manga); r(15 + s, Y + 3, 3, 3, q.piel); }); r(16 + s, Y - 1, 1, 4, lleva ? LUZ : ROJO);
      } else if (pose === 'destornillador') {
        adelante('brazoA', 1); adelante('brazoB', s); r(17, Y + 13 + s, 2, 4, LUZ); r(17 + s, Y + 18 + s, 1, 5, '#e8eff5');
      } else if (pose === 'manos' || pose === 'sentado') { adelante('brazoA', s); adelante('brazoB', 1 - s); }
      else if (pose === 'sillon') { adelante('brazoA', 0); adelante('brazoB', 0); r(17, Y + 11, 3, 6, '#10202f'); r(17, Y + 12, 1, 4, CELESTE); }
      else { const d = [0, 1, 0, -1][paso % 4]; abajo('brazoA', 1, fondo, d); abajo('brazoB', 13, manga, -d); }
    };
    if (atras) brazos();
    if (!sentado) { const d = pose === 'camina' ? [0, 2, 0, -2][paso % 4] : 0; con('piernaA', () => { r(4 - d, 25, 4, 11, sombra(q.panta, 0.3)); r(4 - d, 36, 5, 2, q.zapa); }); con('piernaB', () => { r(9 + d, 25, 4, 11, q.panta); r(9 + d, 36, 5, 2, q.zapa); }); }
    con('torso', () => {
      r(3, Y + 13, 11, 13, q.ropa); r(3, Y + 13, 3, 13, sombra(q.ropa, 0.18));
      if (id === 'nico') { if (!atras) { r(7, Y + 16, 7, 10, '#3a4b5c'); r(9, Y + 18, 3, 1, LUZ); } else r(4, Y + 13, 1, 8, '#3a4b5c'); r(3, Y + 21, 11, 1, '#263442'); }
      if (id === 'juako' && !atras) r(9, Y + 13, 3, 13, '#f4f8fb');
      if (id === 'taiel' && !atras) r(9, Y + 16, 3, 2, '#ffffff');
    });
    con('cabeza', () => {
      r(6, Y + 11, 5, 2, sombra(q.piel, 0.2));
      if (atras) { r(4, Y + 2, 11, 10, q.piel); r(3, Y, 12, 6, q.pelo); r(3, Y + 6, 9, 4, q.pelo); r(4, Y - 1, 10, 1, luz(q.pelo, 0.12)); r(12, Y + 6, 1, 3, sombra(q.piel, 0.2)); if (q.largo) { r(3, Y + 6, 10, 9, q.pelo); r(5, Y + 7, 1, 7, luz(q.pelo, 0.1)); r(9, Y + 7, 1, 7, sombra(q.pelo, 0.2)); } }
      else {
        r(4, Y + 2, 11, 10, q.piel); r(3, Y, 12, 3, q.pelo); r(4, Y - 1, 10, 1, luz(q.pelo, 0.12)); r(3, Y + 3, 3, 5, q.pelo); r(5, Y + 7, 1, 2, sombra(q.piel, 0.15));
        if (id === 'taiel') { r(6, Y + 3, 5, 1, q.pelo); r(6, Y + 4, 2, 1, q.pelo); }
        if (q.largo) { r(2, Y + 3, 3, 12, q.pelo); r(14, Y + 2, 1, 2, q.pelo); }
        r(9, Y + 6, 1, 2, TINTA); r(13, Y + 6, 1, 2, TINTA);
        if (q.cejas) { r(8, Y + 5, 3, 1, q.pelo); r(12, Y + 5, 3, 1, q.pelo); }
        if (q.barba) { r(6, Y + 9, 9, 3, q.pelo); r(10, Y + 9, 3, 1, '#a3543f'); } else r(10, Y + 10, 3, 1, '#a3543f');
      }
      if (q.gorra) { r(3, Y - 1, 12, 4, q.gorra); r(4, Y - 2, 10, 1, luz(q.gorra, 0.2)); if (!atras) r(13, Y + 2, 5, 1, sombra(q.gorra, 0.3)); }
    });
    if (!atras) brazos();
    const on = (n) => px[n] && parte[n] !== 'borde', t = empaque(TINTA);
    for (let y = 1; y < PH - 1; y++) for (let x = 1; x < PW - 1; x++) { const n = y * PW + x; if (!px[n] && (on(n - 1) || on(n + 1) || on(n - PW) || on(n + PW))) { px[n] = t; parte[n] = 'borde'; } }
    return (guardados[k] = { px, parte });
  };

  const gente = Object.keys(GENTE).map((id, i) => ({ id, ...GENTE[id], n: 0, i, x: 0, y: 0, ruta: null, espera: 0, mira: '+y', lleva: null, trabado: 0, reintento: 0 }));
  const tarea = (q) => q.agenda[q.n], lugar = (q) => PUESTOS[tarea(q).puesto];
  // ── Caminatas: se planean enteras antes de salir, en el espacio y en el tiempo ──
  // Cada uno sabe dónde van a estar los demás en cada momento, así nadie se choca ni se traba.
  const PASO = 34, AIRE = 11.5;
  let reloj = 0;
  const en = (q, h) => { // dónde está alguien a la hora h
    if (!q.ruta) return [q.x, q.y];
    const i = q.ruta.findIndex((p) => p[2] >= h); if (i < 0) return q.ruta[q.ruta.length - 1]; if (!i) return q.ruta[0];
    const a = q.ruta[i - 1], b = q.ruta[i], k = b[2] > a[2] ? (h - a[2]) / (b[2] - a[2]) : 1;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  const planear = (q, sale, entra) => {
    const otros = gente.filter((o) => o !== q);
    const tramo = (a, pts, h) => { const l = [[a[0], a[1], h]]; pts.forEach((p) => { const u = l[l.length - 1]; l.push([p[0], p[1], u[2] + Math.hypot(p[0] - u[0], p[1] - u[1]) / PASO]); }); return l; };
    const aire = (x, y, h) => otros.every((o) => { const p = en(o, h); return Math.hypot(p[0] - x, p[1] - y) >= AIRE; });
    const seguro = (l) => l.every((b, i) => { if (!i) return true; const a = l[i - 1]; for (let k = 0.1; k <= 1.001; k += 0.1) if (!aire(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k)) return false; return true; });
    const queda = ([x, y, h]) => { const ultimo = Math.max(h, ...otros.map((o) => (o.ruta ? o.ruta[o.ruta.length - 1][2] : 0))); for (let u = h; u < ultimo + 0.1; u += 0.1) if (!aire(x, y, u)) return false; return true; }; // y nadie pasa por ahí después
    const ini = celda(...sale[sale.length - 1]), fin = celda(...entra[0]), salida = tramo([q.x, q.y], [...sale, centro(ini)], reloj);
    if (!seguro(salida)) return null;
    const h0 = salida[salida.length - 1][2], T = 5 / PASO, capas = [new Map([[ini, { costo: 0, dir: 0, de: -1 }]])];
    for (let k = 0; k < 420; k++) {
      if (capas[k].has(fin)) {
        const llega = tramo(centro(fin), entra, h0 + k * T);
        if (seguro(llega) && queda(llega[llega.length - 1])) { const l = []; for (let c = fin, j = k; j >= 0; j--) { l.unshift([...centro(c), h0 + j * T]); c = capas[j].get(c).de; } return [...salida, ...l.slice(1), ...llega.slice(1)]; }
      }
      const sig = new Map(), h = h0 + (k + 1) * T;
      capas[k].forEach((v, c) => [0, 1, -1, N, -N].forEach((d) => {
        if ((d === 1 && c % N === N - 1) || (d === -1 && c % N === 0)) return;
        const n = c + d; if (!libre[n]) return;
        const costo = v.costo + (d ? 0 : 0.5) + (d !== v.dir ? 1 : 0), ya = sig.get(n);
        if (ya === null || (ya && ya.costo <= costo)) return;
        const [x, y] = centro(n), [a, b] = centro(c);
        if (ya === undefined && !aire(x, y, h)) { sig.set(n, null); return; }
        if (!aire((x + a) / 2, (y + b) / 2, h - T / 2)) return;
        sig.set(n, { costo, dir: d, de: c });
      }));
      sig.forEach((v, c) => { if (!v) sig.delete(c); });
      if (!sig.size) return null;
      capas.push(sig);
    }
    return null;
  };
  const llegar = (q) => {
    const s = lugar(q), t = tarea(q); q.ruta = null; [q.x, q.y] = s.p; q.mira = s.mira; q.espera = t.seg;
    if (t.deja && q.lleva === t.deja) { donde[t.deja] = t.en || t.puesto; q.lleva = null; if (t.al) t.al(); }
    if (t.puesto === 'cafe') donde.taza = q.id;
  };
  const salir = (q) => {
    const t = tarea(q), s = lugar(q);
    const ocupado = (p) => gente.some((o) => o !== q && tarea(o).puesto === p);
    let n = -1;
    const antes = q.lleva; if (!t.hecho && t.toma) q.lleva = t.toma; // para evaluar qué sigue ya con la cosa en la mano
    for (let k = 1; k <= q.agenda.length && n < 0; k++) { const j = (q.n + k) % q.agenda.length, sig = q.agenda[j]; if (sig.si && !sig.si(q)) continue; if (ocupado(sig.puesto)) { if (q.lleva) break; continue; } n = j; }
    q.lleva = antes;
    if (n < 0 || n === q.n) return;
    const d = PUESTOS[q.agenda[n].puesto];
    const ruta = d === s ? null : planear(q, [...(s.via || []).slice().reverse(), s.va || s.p], [...(d.va ? [d.va] : []), ...(d.via || []), d.p]);
    if (d !== s && !ruta) return; // todavía no hay paso: espera en su puesto y vuelve a probar
    if (t.toma) { q.lleva = t.toma; donde[t.toma] = q.id; }
    if (t.fin) t.fin();
    if (t.puesto === 'cafe') donde.taza = 'mesada';
    q.n = n; q.ruta = ruta; q.trabado = 0;
    if (!ruta) llegar(q);
  };
  gente.forEach(llegar);
  gente[1].n = 2; llegar(gente[1]); gente.forEach((q, i) => { q.espera = 3 + i * 2.5; });
  let elegido = null;
  const avanzar = (q, dt) => {
    if (!q.ruta) {
      const p = tarea(q).puesto;
      if (p in donde.silla) { // arrima la silla al sentarse y la corre antes de irse
        const quiere = q.espera > 0 ? 0 : 11, d = quiere - donde.silla[p];
        if (d) { donde.silla[p] += Math.sign(d) * Math.min(Math.abs(d), 26 * dt); return; }
      }
      q.espera -= dt; q.reintento -= dt;
      if (q.espera <= 0 && !(p in donde.silla && donde.silla[p] < 11) && !(q.reintento > 0)) { q.reintento = 0.5; salir(q); }
      return;
    }
    const [x, y] = [q.x, q.y]; [q.x, q.y] = en(q, reloj);
    const dx = q.x - x, dy = q.y - y;
    q.trabado = Math.hypot(dx, dy) < 0.01 ? q.trabado + dt : 0;
    if (!q.trabado) q.mira = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '+x' : '-x') : dy > 0 ? '+y' : '-y';
    if (reloj >= q.ruta[q.ruta.length - 1][2]) llegar(q);
  };

  const persona = (q, t) => {
    const enSillon = Math.abs(q.x - 74) < 4 && q.y > 184 && q.y < 197, s = enSillon ? PUESTOS.sillon : lugar(q), parada = !q.ruta && donde.silla[tarea(q).puesto] > 0, hace = (!q.ruta || enSillon) && !parada, quieta = q.ruta && (elegido || q.trabado > 0), sentada = hace && s.asiento, mira = enSillon ? '+y' : q.mira;
    const atras = mira[0] === '-', izq = mira === '-x' || mira === '+y';
    const cuadroN = hace ? Math.floor(t * (s.pose === 'taza' ? 1.4 : 3.5) + q.i) % 4 : quieta || parada ? 0 : Math.floor(t * 7) % 4;
    const sp = muneco(q.id, atras, hace ? s.pose : 'camina', cuadroN, q.lleva), [a, b] = P(q.x, q.y).map(Math.round);
    const id = 900 + q.i;
    if (!sentada) { for (let y = -4; y <= 3; y++) for (let x = -9; x <= 9; x++) if ((x / 9) ** 2 + (y / 4) ** 2 <= 1) { const i = (b + y) * W + a + x; if (ide[i] === PISO) { alfa = 0.4; pinta(i, empaque(TINTA), 1e9); alfa = 1; } }
    } else { // piernas dobladas, con volumen: salen del asiento y llegan al piso
      const h = s.asiento, ropa = q.panta, zapa = q.zapa; duenio = id; const guarda = actual; actual = null;
      [-4.2, 1.2].forEach((o) => {
        if (mira === '-x') { caja(q.x - 10, q.y + o, h, 10, 3, 3.5, ropa); caja(q.x - 11, q.y + o, 2, 3, 3, h + 1.5, ropa); caja(q.x - 13, q.y + o, 0, 5, 3, 2, zapa); }
        else { caja(q.x + o, q.y, h, 3, 10, 3.5, ropa); caja(q.x + o, q.y + 8, 2, 3, 3, h + 1.5, ropa); caja(q.x + o, q.y + 8, 0, 3, 5, 2, zapa); }
      });
      actual = guarda; contorno(a - 26, b - 26, a + 26, b + 18, (n) => n === id);
    }
    // el cuerpo es un plano vertical parado en su lugar del piso
    const sube = sentada ? s.asiento - 12 : 0, S = q.x + q.y + (sentada ? 1 : 6); let x0 = W, y0 = H, x1 = 0, y1 = 0, vistos = 0, todos = 0;
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const c = sp.px[y * PW + x]; if (!c) continue;
      const X = a + (izq ? -1 : 1) * (x - AX - 8), Yp = b + y - AY - 37 - sube; todos++;
      if (X < 0 || X >= W || Yp < 0 || Yp >= H) continue;
      const i = Yp * W + X, d = S * 1.5 - (Yp + 0.5 - OY);
      duenio = id; if (pinta(i, c, d)) { vistos++; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Yp); y1 = Math.max(y1, Yp); }
    }
    q.visible = vistos / todos;
    q.caja = vistos > 20 ? { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } : { x: 18, y: 150, w: 26, h: 60 }; // si salió, señala la puerta
    if (hace && s.pose === 'destornillador' && Math.floor(t * 7) % 3 === 0) for (let i = 0; i < 4; i++) punto(q.x + (q.mira === '+x' ? 9 : 2) + ((i * 7 + Math.floor(t * 9)) % 5), q.y + (q.mira === '+y' ? 11 : 3), 28 + ((i * 5) % 6), LUZ);
  };

  // ── Lo que se mueve solo: pantallas, luces, vapor y Wi-Fi ──
  const lineas = (eje, fijo, a, z, n, t, c = CELESTE) => { for (let i = 0; i < 4; i++) { const w = 4 + ((i * 5 + n + Math.floor(t * 1.5 + i)) % 10); (eje === 'x' ? carX : carY)(fijo, a, a + w, z - i * 2.4, z - i * 2.4 + 1.1, i ? c : '#ffffff'); } };
  const led = (x, y, z, t, i, c = VERDE) => { if (Math.sin(t * (3 + (i % 5)) + i * 1.7) > -0.3) punto(x, y, z, c, 2, 1); };
  const vivo = (t) => {
    const de = (n) => { duenio = nombres.indexOf(n); };
    de('monitor comercial'); lineas('x', 11, 100, 41, 2, t, '#c3b4f2');
    de('monitor de sistemas 1'); lineas('x', 11, 153, 41, 0, t); de('monitor de sistemas 2'); lineas('x', 11, 175, 41, 5, t, VERDE);
    de('monitor de pruebas 1'); lineas('y', 9, 134, 42, 3, t);
    if (donde.pc === 'prueba') { de('monitor de pruebas 2'); carY(9, 154.5, 171.5, 33.5, 43, '#1d5f45'); for (let i = 0; i < 15; i++) punto(156 + i, 9, 37 + Math.round(3 * Math.sin(i * 0.9 + t * 4)), VERDE, 1, 2); }
    de('rack'); for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) led(221 + k * 2.6, 33, 9.5 + i * 8.6, t, i * 4 + k, (i + k) % 7 ? VERDE : ROJO);
    [86, 101, 116].forEach((y, i) => { de('módem ' + (i + 1)); for (let k = 0; k < 4; k++) led(9, y + 2 + k * 2, 84.5, t, i * 5 + k, k ? VERDE : LUZ); });
    for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; alfa = 0.5 - k * 0.5; punto(62 + Math.sin(k * 6 + i) * 1.5, 16, 32 + k * 14, '#ffffff', 2, 2); } alfa = 1;
  };
  const wifi = (t) => { // ondas que salen de cada equipo hacia adentro del cuarto
    [[3, 227, 0], [112, 3, Math.PI / 2]].forEach(([x, y, hacia], n) => { for (let i = 0; i < 3; i++) {
      const k = (t * 0.45 + i / 3 + n * 0.15) % 1, r = 5 + k * 19; alfa = 0.95 * (1 - k);
      for (let a = -0.85; a <= 0.85; a += 0.7 / r) punto(x + Math.cos(hacia + a) * r, y + Math.sin(hacia + a) * r, 91, '#a9dcff', 1, 2);
    } }); alfa = 1;
  };

  // Se dibuja en chico y se copia agrandado un número entero de veces. El navegador lo
  // achica apenas y con suavizado, así todos los píxeles se ven del mismo grosor.
  const [chico, pantalla] = nuevo(), salida = lienzo.getContext('2d'), imagen = new ImageData(new Uint8ClampedArray(col.buffer), W, H);
  const mostrar = () => {
    const n = Math.max(1, Math.min(6, Math.ceil((lienzo.clientWidth * devicePixelRatio) / W - 0.01)));
    if (lienzo.width !== W * n) { lienzo.width = W * n; lienzo.height = H * n; }
    salida.imageSmoothingEnabled = false;
    salida.clearRect(0, 0, lienzo.width, lienzo.height);
    salida.drawImage(chico, 0, 0, lienzo.width, lienzo.height);
  };
  const [luces, lg] = nuevo();
  const halo = (p, r, c, a) => { const d = lg.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`); lg.fillStyle = d; lg.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); };
  halo(P(117, 155, 50), 74, '255,196,110', 0.4); halo(P(60, 0, 76), 80, '90,170,255', 0.3); halo(P(20, 176, 40), 46, '110,185,255', 0.24); halo(P(18, 106, 40), 34, '190,170,255', 0.18); halo(P(158, 14, 42), 52, '110,185,255', 0.22); halo(P(232, 36, 40), 40, '90,230,160', 0.13); halo(P(176, 95, 40), 62, '255,235,190', 0.2); halo(P(0, 175, 60), 60, '255,140,110', 0.14);
  const cuadro = (t) => {
    alDia(); vivo(t);
    gente.slice().sort((a, b) => a.x + a.y - b.x - b.y).forEach((q) => persona(q, t));
    wifi(t);
    const g = pantalla; g.putImageData(imagen, 0, 0);
    if (elegido) { const c = elegido.caja, m = c.x + Math.floor(c.w / 2); g.fillStyle = LUZ; g.fillRect(m - 2, c.y - 7, 5, 2); g.fillRect(m - 1, c.y - 5, 3, 1); g.fillRect(m, c.y - 4, 1, 1); }
    g.globalCompositeOperation = 'lighter'; g.drawImage(luces, 0, 0); g.globalCompositeOperation = 'source-over';
    mostrar();
  };
  const medir = () => { const t0 = performance.now(); for (let i = 0; i < 20; i++) cuadro(i); return (performance.now() - t0) / 20; };

  // ── Globo, lista y pausa ───────────────────────────────────
  const globo = raiz.querySelector('.dice'), botones = [...raiz.querySelectorAll('[data-taller-persona]')], pausa = raiz.querySelector('[data-frenar]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 1.2, antes = 0, id = 0, cerca = false, frenado = quieto;
  const elegir = (quien) => {
    const q = gente.find((o) => o.id === quien) || null;
    if (q === elegido) return;
    elegido = q; cuadro(t);
    botones.forEach((b) => b.classList.toggle('activo', !!q && b.dataset.tallerPersona === q.id));
    globo.hidden = !q; raiz.classList.toggle('con-globo', !!q);
    if (!q) return;
    const b = botones.find((o) => o.dataset.tallerPersona === q.id);
    globo.replaceChildren(...[['b', b.querySelector('b').textContent], ['i', b.querySelector('span').textContent], ['p', b.querySelector('.bio').textContent], ['p', `${q.ruta ? 'Ahora va a otro puesto' : `Ahora ${tarea(q).dice}`}.`]].map(([e, txt]) => { const n = document.createElement(e); n.textContent = txt; return n; }));
    const an = lienzo.clientWidth, x = ((q.caja.x + q.caja.w / 2) / W) * an, w = globo.offsetWidth, izq = Math.max(8, Math.min(an - w - 8, x - w / 2));
    globo.style.setProperty('--x', `${izq}px`); globo.style.setProperty('--punta', `${x - izq}px`);
    const y = ((q.caja.y - 10) / W) * an, abajo = y - globo.offsetHeight < -40;
    globo.classList.toggle('abajo', abajo);
    globo.style.setProperty('--y', `${abajo ? ((q.caja.y + q.caja.h + 6) / W) * an : y - globo.offsetHeight}px`);
  };
  const quienHay = (e) => { const r = lienzo.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H, m = e.pointerType === 'mouse' ? 3 : 12;
    const c = gente.filter(({ caja: k }) => k && x > k.x - m && x < k.x + k.w + m && y > k.y - m && y < k.y + k.h + m).sort((a, b) => Math.hypot(a.caja.x + a.caja.w / 2 - x, a.caja.y + a.caja.h / 2 - y) - Math.hypot(b.caja.x + b.caja.w / 2 - x, b.caja.y + b.caja.h / 2 - y)); return c[0] && c[0].id; };
  lienzo.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { const q = quienHay(e); lienzo.style.cursor = q ? 'pointer' : ''; elegir(q); } });
  lienzo.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && elegir());
  lienzo.addEventListener('click', (e) => elegir(quienHay(e)));
  botones.forEach((b) => { b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && elegir(b.dataset.tallerPersona)); b.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && elegir()); b.addEventListener('focus', () => elegir(b.dataset.tallerPersona)); b.addEventListener('blur', () => elegir()); b.addEventListener('click', () => elegir(b.dataset.tallerPersona)); });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && elegir());
  document.addEventListener('pointerdown', (e) => !raiz.contains(e.target) && elegir());
  const paso = (dt) => { t += dt; if (elegido) return; reloj += dt; gente.forEach((q) => avanzar(q, dt)); };
  const vuelta = (ahora) => { id = requestAnimationFrame(vuelta); if (ahora - antes < 78) return; paso(Math.min(0.12, (ahora - (antes || ahora)) / 1000)); antes = ahora; cuadro(t); };
  const seguir = () => { cancelAnimationFrame(id); antes = 0; if (cerca && !frenado && !document.hidden) id = requestAnimationFrame(vuelta); };
  const rotulo = () => { pausa.textContent = frenado ? 'Reanudar animación' : 'Pausar animación'; };
  pausa.hidden = false; rotulo();
  pausa.addEventListener('click', () => { frenado = !frenado; rotulo(); seguir(); });
  new IntersectionObserver(([e]) => { cerca = e.isIntersecting; seguir(); }, { rootMargin: '120px' }).observe(lienzo);
  document.addEventListener('visibilitychange', seguir);
  cuadro(t);
  new ResizeObserver(mostrar).observe(lienzo);
  raiz.classList.add('viva');
  // Solo para probar: adelanta la escena sin esperar
  raiz.taller = { gente, PUESTOS, GENTE, cosas: () => cosas, get nombres() { return nombres; }, mapa: { ide, dep, col, W, H, P, empaque }, cables, romper: (f) => { f(); clave = ''; }, persona, alDia, wifi, muneco, donde, medir, paso, cuadro: () => cuadro(t), adelantar: (s) => { for (let i = 0; i < s / 0.08; i++) paso(0.08); cuadro(t); } };
})();
