// Busca huellas de página hecha con IA. Uso: node escanear.js <carpeta con index.html>
// Mide lo que se ve (estilos calculados y texto visible). Es una alarma, no una prueba: el resto se mira a ojo.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  await p.goto('file://' + path.resolve(process.argv[2] || '.', 'index.html'));
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const out = {}, falla = (k, v) => (out[k] ||= []).push(v);
    const cs = (e, q) => getComputedStyle(e, q), todo = [...document.querySelectorAll('body *')].filter((e) => !e.closest('svg'));
    const corto = (e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 70);
    const visible = (e) => e.getBoundingClientRect().width > 0;
    // Diseño
    if (/^["']?(inter|roboto|geist|space grotesk|instrument serif)\b/i.test(cs(document.body).fontFamily)) falla('D1 tipografía por defecto', cs(document.body).fontFamily);
    todo.forEach((e) => {
      const s = cs(e);
      if (s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text') falla('D2 texto con degradado', corto(e));
      if (/gradient/.test(s.backgroundImage) && e.offsetHeight > 80) falla('D3 fondo con degradado', e.className || e.tagName);
      if (s.backdropFilter && s.backdropFilter !== 'none') falla('D4 vidrio esmerilado', e.className || e.tagName);
      if (parseFloat(s.borderLeftWidth) >= 3 && parseFloat(s.borderTopWidth) < 2 && parseFloat(s.borderRadius) > 0) falla('D5 tarjeta con borde de color', corto(e));
      if (/mono/i.test(s.fontFamily)) falla('D6 letra monoespaciada', corto(e));
      if (s.animationIterationCount === 'infinite' && e.offsetWidth < 16 && e.offsetWidth) falla('D7 punto que late', e.className);
    });
    document.querySelectorAll('h1, h2').forEach((h) => {
      const a = h.previousElementSibling;
      if (a && a.textContent.trim() && corto(a).length < 45 && parseFloat(cs(a).fontSize) < 17) falla('D8 rotulito sobre el título', corto(a));
      if (h.querySelector('em, i')) falla('D9 palabra en itálica en el título', corto(h));
    });
    if (cs(document.querySelector('h1')).textAlign === 'center') falla('D10 inicio centrado', corto(document.querySelector('h1')));
    document.querySelectorAll('ul, ol, div').forEach((g) => {
      const h = [...g.children].filter(visible); if (h.length < 3 || h.length > 6) return;
      const c = h.map((e) => { const t = e.firstElementChild?.matches('button, a, article') ? e.firstElementChild : e; return { r: t.getBoundingClientRect(), s: cs(t) }; });
      const fila = c.every((x) => Math.abs(x.r.top - c[0].r.top) < 3 && Math.abs(x.r.width - c[0].r.width) < 3);
      const caja = c.every((x) => parseFloat(x.s.borderRadius) > 3 && (x.s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(x.s.borderTopWidth) > 0) && x.r.height > 120);
      if (fila && caja) falla('D11 fila de tarjetas iguales', `${h.length}: ${h.map((e) => corto(e).slice(0, 18)).join(' / ')}`);
      const num = h.every((e) => /^["']?(counter|0?\d)/.test(cs(e, '::before').content) && parseFloat(cs(e, '::before').borderRadius) > 8 || /^0?\d$/.test(e.firstElementChild?.textContent.trim() || ''));
      if (fila && num) falla('D12 pasos con números en círculos', `${h.length} columnas`);
    });
    const sec = [...document.querySelectorAll('main > section')], pad = sec.map((e) => Math.round(parseFloat(cs(e).paddingTop)));
    const igual = Math.max(...pad.map((x) => pad.filter((y) => y === x).length));
    if (sec.length > 4 && igual / sec.length > 0.6) falla('D13 mismo aire en todas las secciones', `${igual} de ${sec.length}: ${pad.join(', ')} px`);
    // Texto
    const quitar = '.dice, [hidden], script, style';
    const T = [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main .mas')].filter((e) => !e.querySelector('p, h3, li, .mas') && !e.closest(quitar)).map((e) => e.textContent.trim().replace(/\s+/g, ' ')).filter(Boolean);
    const regla = (k, re) => T.forEach((t) => re.test(t) && falla(k, t.slice(0, 110)));
    regla('T1 "no es X, es Y"', /\bno (es|son|se trata|solo|sólo)\b[^.]*(,|\.) ?(es|son|sino|también)\b/i);
    regla('T2 palabras de folleto', /soluciones|integral|a medida|potenci|impuls|optimiz|transform|sin complicaciones|tranquilidad|confianza|eficien|innova|robust|seamless|de punta a punta|bajo control|llave en mano|al siguiente nivel/i);
    regla('T3 frase tranquilizadora de molde', /palabras simples|vos decid[íi]s|sin sorpresas|sin vueltas|también es para vos|hablemos|empecemos/i);
    regla('T4 raya larga o punto medio', /—| · /);
    regla('T5 oración sin verbo, con coma de remate', /(^|\. )(Los|Las|El|La|Cada|Todo)[^.,]{4,40}, (en|con|sin) [^.]*\./);
    regla('T6 cosas que hablan o esperan', /\b(no esperan?|no perdona|habla por|trabaja por vos)\b/i);
    document.querySelectorAll('h1, h2').forEach((h) => {
      const t = corto(h);
      if (/^(primero|antes|menos|más)\b.*,.*\b(después|más|menos)\b/i.test(t)) falla('T7 título en espejo', t);
      if (/^(tres|cuatro|cinco|3|4|5) (cosas|razones|pasos|formas)/i.test(t)) falla('T8 título que cuenta la lista', t);
      if (/\bque (tu|su) .* no (tiene|sabía)/i.test(t)) falla('T9 título de fórmula', t);
      if (/^¿.*\?$/.test(t)) falla('T10 pregunta retórica de cierre', t);
      if (/\.$/.test(t)) falla('T11 título con punto', t);
    });
    const tr = T.join(' ').match(/[\wáéíóúñ]+, (?!y |que |esté )(?:(?:el|la|los|las|su) )?[\wáéíóúñ]+(?: [\wáéíóúñ]+)? y [\wáéíóúñ]+/gi) || [];
    if (tr.length > 4) falla('T12 enumeraciones de a tres', `${tr.length}: ${tr.slice(0, 12).join(' | ')}`);
    const rep = {}; document.body.innerText.toLowerCase().replace(/(primera )?visita[^.]{0,25}sin cargo/g, () => { rep.v = (rep.v || 0) + 1; });
    if (rep.v > 2) falla('T13 oferta repetida', `"visita sin cargo" ${rep.v} veces a la vista`);
    // Restos
    if (/lorem|ipsum|tu empresa aquí|example\.com|John Doe|undefined/i.test(document.body.textContent)) falla('R1 texto de relleno', '');
    if (!document.querySelector('meta[property="og:image"]')) falla('R2 sin imagen para compartir', '');
    if (/\p{Extended_Pictographic}/u.test(document.body.innerText.replace(/[©®™]/g, ''))) falla('R3 emojis', '');
    return out;
  });
  const n = Object.keys(r).length;
  console.log(`${n} huellas`); Object.entries(r).forEach(([k, v]) => { console.log('\n' + k); v.slice(0, 6).forEach((x) => console.log('   ' + x)); });
  await b.close(); process.exitCode = n ? 1 : 0;
})();
