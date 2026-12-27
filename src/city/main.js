const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const projects = JSON.parse($('#data').textContent);
const long = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Lista y filtros */
const box = $('[data-filters]'), buttons = $$('button', box), rows = $$('li[data-theme]');
box.hidden = false;
const theme = () => new URLSearchParams(location.search).get('tema') ?? '';
function filter(v) {
  if (!buttons.some((b) => b.dataset.theme === v)) v = '';
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.theme === v));
  for (const r of rows) r.hidden = Boolean(v) && r.dataset.theme !== v;
  $('[data-status]').textContent = `${rows.filter((r) => !r.hidden).length} proyectos`;
}
box.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const u = new URL(location.href); u.hash = '';
  b.dataset.theme ? u.searchParams.set('tema', b.dataset.theme) : u.searchParams.delete('tema');
  history.pushState(null, '', u); filter(b.dataset.theme);
});
filter(theme());

/* Al pasar por encima de una tarjeta con demo, el vídeo arranca */
if (!still && matchMedia('(hover: hover)').matches) for (const v of $$('[data-peek]')) {
  const card = v.closest('.card');
  card.addEventListener('pointerenter', () => v.play().catch(() => {}));
  card.addEventListener('pointerleave', () => v.pause());
}

/* Línea del tiempo: los meses con más obra ocupan más */
const weight = long.map((_, i) => 0.7 + 0.5 * projects.filter((p) => Math.floor(p.at) === i).length);
const total = weight.reduce((a, b) => a + b), start = weight.map((_, i) => weight.slice(0, i).reduce((a, b) => a + b, 0) / total);
const toDay = (u) => { if (u >= 1) return 12; let i = 11; while (start[i] > u) i--; return i + (u - start[i]) / (weight[i] / total); };

const root = $('[data-city]'), range = $('[data-range]'), play = $('[data-play]'), count = $('[data-count]'), tag = $('[data-tag]'), panel = $('[data-panel]');
let city, u = 0, playing = false, open = null, hovered = null, opener = null;
const SECONDS = 17;

function paint() {
  const d = toDay(u), n = projects.filter((p) => p.at <= d).length, m = long[Math.min(11, Math.floor(d))];
  city.setDay(d); range.value = String(Math.round(u * 1000)); range.style.setProperty('--u', `${u * 100}%`);
  range.setAttribute('aria-valuetext', `${m}, ${n} de ${projects.length} edificios`);
  count.textContent = u >= 1 ? `${n} edificios` : `${m}, ${n}`;
}
function setPlaying(v) { playing = v; play.textContent = v ? 'Pausa' : u >= 1 ? 'Construir otra vez' : 'Seguir'; }
function finish() { u = 1; setPlaying(false); paint(); }

// Hueco libre para la ciudad: lo que dejan el texto y los mandos, o la ficha si está abierta
function gap() {
  const small = innerWidth < 760, H = root.clientHeight, W = root.clientWidth;
  if (open) return small ? { top: 0, right: 0, bottom: 0, left: 0 } : { top: 0, right: panel.offsetWidth, bottom: 0, left: 0 };
  return small ? { top: $('.sky').offsetHeight + 4, right: 10, bottom: H - $('.light').offsetTop + 4, left: 10 } : { top: 24, right: W * 0.05, bottom: 112, left: W * (W < 1200 ? 0.31 : 0.2) };
}
const room = () => city.room(gap());
function show(id, { push = true, focus = true } = {}) {
  const p = projects.find((x) => x.id === id);
  for (const v of $$('video', panel)) v.pause();
  if (!p) {
    open = null; panel.hidden = true; root.classList.remove('is-open'); city.home(gap());
    if (push && location.hash) history.pushState(null, '', location.pathname + location.search);
    if (focus) (opener?.isConnected ? opener : range).focus({ preventScroll: true });
    return;
  }
  if (u < 1) finish();
  if (!open) opener = document.activeElement === document.body ? null : document.activeElement;
  open = id; panel.hidden = false; panel.scrollTop = 0; root.classList.add('is-open');
  for (const a of $$('article', panel)) a.hidden = a.dataset.project !== id;
  const a = $(`[data-project="${id}"]`, panel); if (focus) $('h2', a).focus({ preventScroll: true });
  const v = $('video', a); if (v && !still) v.play().catch(() => {});
  city.focus(id, gap()); tag.hidden = true;
  if (push) history.pushState(null, '', `${location.pathname}${location.search}#${id}`);
}
const step = (n) => { const i = projects.findIndex((p) => p.id === open); show(projects[(i + n + projects.length) % projects.length].id, { focus: false }); };

async function boot() {
  await Promise.race([document.fonts.load('800 60px "Anek Latin"'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  const { createCity } = await import('./city.js');
  // El navegador salta al ancla al terminar de cargar: hay que esperar para poder volver arriba.
  if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
  city = createCity($('[data-canvas]'), projects, {
    still,
    onHover(p) { hovered = p; if (!p || open === p.id) tag.hidden = true; else { tag.textContent = p.name; tag.hidden = false; } },
    onPick: (id) => { if (id || open) show(id, { focus: Boolean(id) }); },
    onFrame(dt) {
      if (playing) { u = Math.min(1, u + dt / SECONDS); city.swing(0.6 * (1 - u) ** 2); paint(); if (u >= 1) finish(); }
      if (hovered && !tag.hidden) { const [x, y] = city.project(hovered); tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; }
    },
  });
  for (const e of $$('[data-ui]')) e.hidden = false;
  root.classList.add('ready'); room();
  const id = location.hash.slice(1), linked = projects.some((p) => p.id === id);
  if (still || linked) finish(); else { setPlaying(true); paint(); }
  if (linked) { scrollTo({ top: 0, behavior: 'instant' }); show(id, { push: false }); }

  play.addEventListener('click', () => { if (playing) return setPlaying(false); if (u >= 1) { if (open) show(null, { focus: false }); u = 0; } still ? finish() : setPlaying(true); });
  range.addEventListener('input', () => { setPlaying(false); u = range.value / 1000; setPlaying(false); paint(); });
  for (const b of $$('[data-zoom]')) b.addEventListener('click', () => city.zoom(Number(b.dataset.zoom)));
  for (const b of $$('.light button')) b.addEventListener('click', () => {
    city.light(b.value); root.dataset.light = b.value; for (const o of $$('.light button')) o.setAttribute('aria-pressed', String(o === b));
  });
  for (const b of $$('[data-step]')) b.addEventListener('click', () => step(Number(b.dataset.step)));
  $('[data-close]').addEventListener('click', () => show(null));
  addEventListener('keydown', (e) => { if (open && e.key === 'Escape') show(null); });
  addEventListener('resize', room);
  for (const a of $$('[data-visit]')) a.addEventListener('click', (e) => { e.preventDefault(); show(a.dataset.visit); opener = a.closest('.card').querySelector('.links a'); scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' }); });
  if (import.meta.env.DEV || location.search.includes('prueba')) window.__city = city;
}
addEventListener('popstate', () => { filter(theme()); if (city) { const id = location.hash.slice(1); if (id !== (open ?? '')) show(projects.some((p) => p.id === id) ? id : null, { push: false, focus: false }); } });
boot().catch((err) => {
  console.warn('La ciudad 3D no se puede mostrar:', err);
  root.classList.add('flat'); $('[data-hint]').textContent = 'Tu navegador no puede mostrar la ciudad en 3D, pero tienes todos los proyectos en la lista.';
  for (const a of $$('.links [data-visit]')) a.hidden = true;
  for (const a of $$('.scene, .screen')) a.removeAttribute('href');
});
