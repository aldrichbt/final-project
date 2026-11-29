(function () {
'use strict';

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function shade(hex, p) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = p < 0 ? 0 : 255, a = Math.abs(p) / 100;
  r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

/* ================= garment illustrations (generic, not official products) ================= */
let uid = 0;
const nid = () => 'g' + (++uid);
const MIR = 'transform="translate(200 0) scale(-1 1)"';
const TORSO = 'M62 62 L82 44 Q100 54 118 44 L138 62 L142 112 L144 212 Q100 222 56 212 L58 112 Z';
const TORSO_V = 'M66 60 L82 44 Q100 54 118 44 L134 60 L140 112 L144 212 Q100 222 56 212 L60 112 Z';
const SLEEVE = 'M36 70 C40 60 52 56 66 57 L64 112 L50 198 L20 190 L26 100 C27 86 30 76 36 70 Z';
const CUFF = 'M20.7 179 L52.1 185 L50 198 L20 190 Z';

function baffles(y0, y1, step, x0, x1, bend) {
  let s = '';
  const mx = (x0 + x1) / 2;
  for (let y = y0; y <= y1; y += step) {
    s += `<path d="M${x0} ${y} Q${mx} ${y + bend} ${x1} ${y}" fill="none" stroke="rgba(0,0,0,.30)" stroke-width="1.5"/>` +
         `<path d="M${x0} ${y + 2.6} Q${mx} ${y + 2.6 + bend} ${x1} ${y + 2.6}" fill="none" stroke="rgba(255,255,255,.17)" stroke-width="2.6"/>`;
  }
  return s;
}

function jacketArt(c) {
  const id = nid(), T = c.vest ? TORSO_V : TORSO;
  const pocket = c.pocket || shade(c.body, -12), zip = c.zip || '#ebe6da';
  const puff = c.tex === 'puffer';
  let o = `<svg class="art" viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>` +
    `<clipPath id="${id}t"><path d="${T}"/></clipPath><clipPath id="${id}s"><path d="${SLEEVE}"/></clipPath>` +
    `<clipPath id="${id}a"><path d="${T}"/>${c.vest ? '' : `<path d="${SLEEVE}"/><path d="${SLEEVE}" ${MIR}/>`}</clipPath></defs>`;
  // hanger
  o += `<path d="M100 34 V22 C100 12 112 11 112 19 C112 25 106 26 104 23" fill="none" stroke="#a3a9a8" stroke-width="2.4" stroke-linecap="round"/>` +
       `<path d="M100 34 L${c.vest ? 38 : 50} ${c.vest ? 68 : 62} M100 34 L${c.vest ? 162 : 150} ${c.vest ? 68 : 62}" stroke="#c9a679" stroke-width="5.4" stroke-linecap="round"/>`;
  if (c.hood) o += `<path d="M70 62 C66 38 84 30 100 30 C116 30 134 38 130 62 Z" fill="${shade(c.body, -24)}"/><path d="M80 50 Q100 28 120 50 Q100 60 80 50Z" fill="rgba(0,0,0,.38)"/>`;
  if (!c.vest) {
    const sl = m => `<g ${m ? MIR : ''}><path d="${SLEEVE}" fill="${c.body}"/>` +
      (c.accent ? `<g clip-path="url(#${id}s)"><rect x="0" y="0" width="80" height="96" fill="${c.accent}"/></g>` : '') +
      (puff ? `<g clip-path="url(#${id}s)">${baffles(82, 186, 15, 10, 72, 3)}</g>` : '') +
      `<path d="${CUFF}" fill="${c.trim}"/><path d="${SLEEVE}" fill="url(#g-vol)"/></g>`;
    o += sl(false) + sl(true);
  }
  o += `<path d="${T}" fill="${c.body}"/><g clip-path="url(#${id}t)">`;
  if (c.accent) o += `<path d="M40 40 H160 V104 Q100 114 40 104 Z" fill="${c.accent}"/>`;
  if (puff) o += baffles(c.vest ? 76 : 78, 200, 16, 50, 150, 6);
  o += `<path d="M57 201 Q100 211 143 201 L146 214 L54 214 Z" fill="rgba(0,0,0,.18)"/>` +
       `<path d="M76 70 Q82 150 70 214" fill="none" stroke="rgba(0,0,0,.10)" stroke-width="4" stroke-linecap="round"/>` +
       `<path d="M128 80 Q122 150 130 214" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="4" stroke-linecap="round"/></g>`;
  if (c.vest) o += `<path d="M66 60 C60 82 60 98 60 112" fill="none" stroke="${c.trim}" stroke-width="3.6" stroke-linecap="round"/><path d="M134 60 C140 82 140 98 140 112" fill="none" stroke="${c.trim}" stroke-width="3.6" stroke-linecap="round"/>`;
  if (!puff) o += `<path d="M108 114 L132 114 L131 140 L109 140 Z" fill="${pocket}" stroke="rgba(0,0,0,.25)" stroke-width="1"/><path d="M109 115.5 H131" stroke="${zip}" stroke-width="1.6" stroke-linecap="round"/>`;
  o += `<path d="M64 178 L75 207" stroke="rgba(0,0,0,.38)" stroke-width="1.6" stroke-linecap="round"/><path d="M136 178 L125 207" stroke="rgba(0,0,0,.38)" stroke-width="1.6" stroke-linecap="round"/>`;
  if (c.tex === 'fleece') o += `<rect width="200" height="250" filter="url(#fleece)" clip-path="url(#${id}a)" opacity=".7"/>`;
  o += `<path d="${T}" fill="url(#g-vol)"/>`;
  o += `<path d="M83 41 Q100 34 117 41 Q100 50 83 41Z" fill="${shade(c.trim, -45)}"/>` +
       `<path d="M79 43 Q100 55 121 43 L123 55 Q100 69 77 55 Z" fill="${c.trim}"/>` +
       `<path d="M79 43 Q100 55 121 43" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="1.2"/>`;
  o += `<path d="M100 61 V217" stroke="${zip}" stroke-width="2.6"/><path d="M100 61 V217" stroke="rgba(0,0,0,.42)" stroke-width="2.6" stroke-dasharray="1.1 1.5"/>` +
       `<rect x="97.8" y="58" width="4.4" height="11" rx="2.2" fill="#d9d3c5" stroke="rgba(0,0,0,.35)" stroke-width=".6"/>`;
  return o + '</svg>';
}

function shirtArt(c) {
  const dark = shade(c.body, -24);
  const base = c.kind === 'flannel' ? 'url(#plaid-red)' : c.body;
  let o = `<svg class="art" viewBox="0 0 240 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`;
  o += `<rect x="8" y="32" width="50" height="98" rx="13" fill="${dark}"/><rect x="182" y="32" width="50" height="98" rx="13" fill="${dark}"/>`;
  o += `<rect x="26" y="10" width="188" height="130" rx="14" fill="${base}"/>`;
  if (c.kind === 'tee') {
    o += c.stripe.map((col, i) => `<rect x="42" y="${60 + i * 13}" width="156" height="8" fill="${col}"/>`).join('');
    o += `<path d="M90 10 Q120 46 150 10 Z" fill="${shade(c.body, -38)}"/><path d="M90 10 Q120 46 150 10" fill="none" stroke="${c.trim}" stroke-width="6" stroke-linecap="round"/>`;
  } else if (c.kind === 'flannel') {
    o += `<path d="M88 10 L121 10 L121 46 Z" fill="#7d211b" stroke="rgba(0,0,0,.35)" stroke-width="1"/><path d="M152 10 L119 10 L119 46 Z" fill="#7d211b" stroke="rgba(0,0,0,.35)" stroke-width="1"/>`;
    o += `<path d="M120 40 V140" stroke="rgba(0,0,0,.4)" stroke-width="1.6"/>`;
    o += [58, 84, 110, 132].map(y => `<circle cx="120" cy="${y}" r="3.6" fill="#f2efe6" stroke="rgba(0,0,0,.35)" stroke-width="1"/>`).join('');
    o += `<rect x="146" y="58" width="36" height="34" rx="3" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="1.6"/><path d="M146 66 H182" stroke="rgba(0,0,0,.4)" stroke-width="1.4"/>`;
  } else {
    o += `<path d="M90 10 Q120 46 150 10 Z" fill="${shade(c.body, -38)}"/><path d="M90 10 Q120 46 150 10" fill="none" stroke="${c.trim}" stroke-width="6" stroke-linecap="round"/>`;
    o += `<rect x="113" y="30" width="14" height="48" rx="3" fill="${shade(c.body, -16)}" stroke="rgba(0,0,0,.25)" stroke-width="1"/>`;
    o += [40, 54, 68].map(y => `<circle cx="120" cy="${y}" r="2.8" fill="#efe9d8" stroke="rgba(0,0,0,.3)" stroke-width=".8"/>`).join('');
    o += `<rect x="42" y="98" width="156" height="3" fill="${c.stripe[0]}" opacity=".85"/>`;
  }
  o += `<rect x="26" y="10" width="188" height="130" rx="14" fill="url(#g-vert)"/>`;
  o += `<path d="M58 14 V138" stroke="rgba(0,0,0,.10)" stroke-width="1.6"/><path d="M182 14 V138" stroke="rgba(0,0,0,.10)" stroke-width="1.6"/>`;
  o += `<path d="M30 106 H210" stroke="rgba(0,0,0,.14)" stroke-width="2.2" stroke-linecap="round"/><path d="M30 109 H210" stroke="rgba(255,255,255,.2)" stroke-width="1.6"/>`;
  return o + '</svg>';
}

const art = c => (c.kind === 'jacket' ? jacketArt(c) : shirtArt(c));

/* ================= content (words and diagrams are in content.js) ================= */
const { store, esc, STEPS, PIECES, SOURCES } = window.PW;
const ORDER = PIECES.map(p => p.id);
const END = 'sources';             // the last page: all sources
const PAGES = ORDER.concat(END);
const BY = {};
PIECES.forEach(p => { p.fold = p.g.kind !== 'jacket'; p.make = () => art(p.g); BY[p.id] = p; });

/* ================= state ================= */
const stage = $('#stage'), scene = $('#scene'), intro = $('#intro'), panel = $('#panel');
let seen = new Set(store.get('pw-seen', []));
let cur = null, busy = false;

/* ================= wardrobe ================= */
function buildScene() {
  const W = 59.6;
  const tiers = [
    { ids: ['1', '2a', '2b', '2c', '2d'], w: 10.8, top: 2.3 },
    { ids: ['3a', '3b', '3c', '4'], w: 11.4, top: 18.4 },
    { ids: ['5a', '5b', '5c'], w: 14.2, top: 35.9 }
  ];
  let n = 0, items = '';
  tiers.forEach(t => {
    const sp = W / t.ids.length;
    t.ids.forEach((id, i) => {
      const p = BY[id];
      const left = (sp * (i + .5) - t.w / 2).toFixed(2);
      items += `<button type="button" class="garment ${p.fold ? 'fold' : 'hung'}" data-id="${id}" style="left:${left}cqw;top:${t.top}cqw;width:${t.w}cqw;--n:${n++}" aria-label="Open piece ${id.toUpperCase()}: ${esc(p.tip)}">` +
        `<span class="hang"><span class="gsvg">${p.make()}</span></span><span class="tag">${id.toUpperCase()}</span><span class="tip">${esc(p.tip)}</span></button>`;
    });
  });
  const door = (side) => `<div class="door ${side}"><div class="face"><i class="knob"></i></div><div class="back"></div></div>`;
  scene.innerHTML = `<div class="wardrobe"><div class="crown"></div><div class="sign"><img src="assets/patagonia-logo.png" alt="Patagonia"></div><div class="cab"><div class="interior">` +
    `<div class="rail" style="top:3.1cqw"></div><div class="rail" style="top:19.25cqw"></div><div class="board" style="top:34.2cqw"></div>` +
    items + `<div class="dim"></div></div></div>` + door('l') + door('r') +
    `<div class="plinth"></div><div class="foot l"></div><div class="foot r"></div></div>`;
}

/* ================= panel ================= */
panel.innerHTML = `<button class="back" id="btn-back" type="button"><span aria-hidden="true">←</span> Wardrobe</button>` +
  `<div class="hero-wrap" id="hero-wrap"></div>` +
  `<nav class="swatches" id="swatches" aria-label="All pieces">${ORDER.map((id, i) => {
    const p = BY[id], gap = i > 0 && BY[ORDER[i - 1]].step !== p.step;
    return `<button type="button" class="sw${gap ? ' gap' : ''}" data-id="${id}" style="--sc:${p.color}" aria-label="${esc(p.tip)}" title="${esc(p.tip)}">${id}</button>`;
  }).join('')}<button type="button" class="sw gap" data-id="sources" style="--sc:#14241d" aria-label="Sources" title="Sources">≡</button></nav>` +
  `<article class="card" id="card" tabindex="-1"></article>`;
const card = $('#card'), heroWrap = $('#hero-wrap');

function cardHTML(p) {
  const i = ORDER.indexOf(p.id), last = i === ORDER.length - 1;
  return `<img class="brandmark" src="assets/patagonia-logo.png" alt="Patagonia" data-r><header class="meta" data-r><span class="chip step">Step ${p.step} · ${STEPS[p.step]}</span><span class="chip id">${p.id.toUpperCase()}</span></header>` +
    `<h2 data-r>${p.title}</h2>` +
    `<div class="scroll"><p class="lead" data-r>${p.lead}</p>${p.body()}</div>` +
    `<footer data-r>${navHTML(i === 0, `${i + 1} / ${ORDER.length}`, last ? 'Sources →' : 'Next →')}</footer>`;
}
function navHTML(first, count, next) {
  return `<div class="nav"><button type="button" class="btn ghost sm" data-nav="-1" ${first ? 'disabled' : ''}>← Previous</button><span class="count">${count}</span>` +
    `<button type="button" class="btn primary sm" data-nav="1">${next}</button></div>`;
}

/* ================= sources: all together at the end ================= */
function refsHTML() {
  return `<div class="refs"><section><h4>Sources that I read</h4><ul>${SOURCES.read.map(x => `<li>${x}</li>`).join('')}</ul></section>` +
    `<section><h4>Academic references</h4><ul>${SOURCES.academic.map(x => `<li>${x}</li>`).join('')}</ul><p class="tm">${SOURCES.trademark}</p></section></div>`;
}
function sourcesHTML() {
  return `<img class="brandmark" src="assets/patagonia-logo.png" alt="Patagonia" data-r><header class="meta" data-r><span class="chip step">The end of the report</span></header>` +
    `<h2 data-r>Sources</h2><div class="scroll"><p class="lead" data-r>I read these sources. I used them to check the facts in this report.</p>${refsHTML()}</div>` +
    `<footer data-r>${navHTML(false, 'Sources', 'Finish ✓')}</footer>`;
}
/* a hang tag: the picture for the sources page */
function tagArt() {
  const tag = 'M62 62 L100 46 L138 62 L138 222 Q138 232 128 232 L72 232 Q62 232 62 222 Z';
  return `<svg class="art" viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">` +
    `<path d="M100 10 C86 28 114 42 100 66" fill="none" stroke="#b08b5a" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="${tag}" fill="#1f4e3d"/><circle cx="100" cy="66" r="6" fill="#f2efe6"/>` +
    `<text x="100" y="112" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="700" fill="#fff">Sources</text>` +
    `<path d="M76 136 H124 M76 152 H124 M76 168 H112 M76 190 H124 M76 206 H104" stroke="#bfd8cb" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="${tag}" fill="url(#g-vol)"/></svg>`;
}
const END_PAGE = { color: '#1f4e3d', fold: false, make: tagArt };

function paintPanel(id, mode) {
  const p = id === END ? END_PAGE : BY[id]; cur = id;
  panel.style.setProperty('--c', p.color);
  heroWrap.innerHTML = `<div class="hero ${p.fold ? 'fold' : 'hung'}${mode === 'swap' ? ' swapin' : ''}" style="--hw:${p.fold ? 30 : 26}cqw"><span class="gsvg">${p.make()}</span></div>`;
  card.innerHTML = id === END ? sourcesHTML() : cardHTML(p);
  card.style.setProperty('--base', mode === 'open' ? '.5s' : '.05s');
  $$('[data-r]', card).forEach((el, i) => el.style.setProperty('--i', i));
  $$('.sw', panel).forEach(b => b.classList.toggle('on', b.dataset.id === id));
  stopPlay();
  if (id !== END) markSeen(id);
  setHash(id);
}

/* ================= diagrams ================= */
let playTimer = null;
function stopPlay() {
  if (playTimer) { clearInterval(playTimer); playTimer = null; }
  $$('.play.on', panel).forEach(b => { b.classList.remove('on'); b.textContent = '▶ Play'; });
}
function selectNode(btn) {
  const f = btn.closest('.dgm');
  if (!f) return;
  const i = btn.dataset.i;
  $$('[data-i]', f).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  $$('.dd', f).forEach(d => d.classList.toggle('on', d.dataset.for === i));
}
function playFigure(btn) {
  const was = btn.classList.contains('on');
  stopPlay();
  if (was) return;
  const nodes = $$('[data-i]', btn.closest('.dgm'));
  let i = nodes.findIndex(n => n.getAttribute('aria-pressed') === 'true');
  btn.classList.add('on'); btn.textContent = '■ Stop';
  const next = () => { i = (i + 1) % nodes.length; selectNode(nodes[i]); };
  next();
  playTimer = setInterval(next, 2800);
}
function setHash(id) { try { history.replaceState(null, '', '#/' + id); } catch (e) {} }
function clearHash() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }

function markSeen(id) {
  seen.add(id); store.set('pw-seen', [...seen]); refreshProgress();
}
function refreshProgress() {
  $$('.garment', scene).forEach(g => g.classList.toggle('seen', seen.has(g.dataset.id)));
  $('#pcount').textContent = seen.size;
  $('.bar i').style.width = (seen.size / ORDER.length * 100) + '%';
  $('#done').hidden = seen.size < ORDER.length;
  $('#btn-start').textContent = seen.size === 0 ? 'Start the story' : (seen.size < ORDER.length ? 'Continue the story' : 'Replay the story');
}

/* ================= transitions ================= */
async function runVT(update, oldEl) {
  if (!document.startViewTransition || reduced) { update(); return; }
  if (oldEl) oldEl.style.viewTransitionName = 'hero';
  const t = document.startViewTransition(() => {
    if (oldEl) oldEl.style.viewTransitionName = '';
    const n = update();
    if (n) n.style.viewTransitionName = 'hero';
  });
  try { await t.finished; } catch (e) {}
  $$('.gsvg').forEach(e => { e.style.viewTransitionName = ''; });
}

function openPiece(id, fromBtn) {
  const old = fromBtn && $('.gsvg', fromBtn);
  runVT(() => {
    intro.hidden = true; scene.hidden = true; panel.hidden = false;
    stage.dataset.view = 'panel';
    paintPanel(id, 'open');
    return $('.hero .gsvg', panel);
  }, old);
  setTimeout(() => card.focus({ preventScroll: true }), 900);
}

function closePanel() {
  stopPlay();
  const id = cur, old = $('.hero .gsvg', panel);
  runVT(() => {
    panel.hidden = true; intro.hidden = false; scene.hidden = false;
    stage.dataset.view = 'wardrobe';
    clearHash();
    return $(`.garment[data-id="${id}"] .gsvg`, scene);
  }, old);
  setTimeout(() => { const g = $(`.garment[data-id="${id}"]`, scene); if (g) g.focus({ preventScroll: true }); }, 900);
}

function swap(id, dir) {
  if (busy || id === cur) return;
  busy = true;
  panel.style.setProperty('--dir', dir);
  card.style.setProperty('--dir', dir);
  heroWrap.style.setProperty('--dir', dir);
  card.classList.add('out'); heroWrap.classList.add('out');
  setTimeout(() => {
    paintPanel(id, 'swap');
    card.scrollTop = 0;
    card.classList.remove('out'); heroWrap.classList.remove('out');
    busy = false;
  }, reduced ? 0 : 230);
}

function step(d) {
  const i = PAGES.indexOf(cur) + d;
  if (i < 0) return;
  if (i >= PAGES.length) { closePanel(); return; }
  swap(PAGES[i], d);
}

/* ================= dialogs / report ================= */
const byline = () => `${$('#who').textContent.trim()} · Student ID ${$('#sid').textContent.trim()} · ${$('#course').textContent.trim()}`;
function buildReport() {
  const groups = {};
  ORDER.forEach(id => { const p = BY[id]; (groups[p.step] = groups[p.step] || []).push(p); });
  $('#rep-body').innerHTML = `<img class="doc-logo" src="assets/patagonia-logo.png" alt="Patagonia"><h1>“Don’t Buy This Jacket”: Patagonia and consumer psychology</h1><p class="byline">${esc(byline())}</p>` +
    Object.keys(groups).map(s => `<section><h2>${s}. ${STEPS[s]}</h2>` +
      groups[s].map(p => `<h3>${p.id.toUpperCase()} · ${p.title}</h3><p>${p.lead}</p>${p.body(true)}`).join('') + `</section>`).join('') +
    `<section><h2>Sources</h2>${refsHTML()}</section>`;
}
function openDlg(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  $$('[data-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
});
const showReport = () => { buildReport(); openDlg($('#dlg-report')); };
$('#btn-report').addEventListener('click', showReport);
$('#btn-report-top').addEventListener('click', showReport);
$('#rep-print').addEventListener('click', () => window.print());

/* Live check of this page: two rules of ASD-STE100 (sentence length and paragraph length) */
function steCheck() {
  const LIM = 20, PAR = 6, all = [], blocks = [];
  buildReport();
  $$('#rep-body p, #rep-body li, #rep-body dd, #rep-body h3, #rep-body h4, #rep-body figcaption').forEach(el => {
    if (el.matches('.byline') || el.closest('.refs')) return; // the source list holds titles, not report text
    const t = el.textContent.replace(/\s+/g, ' ').trim();
    if (!t) return;
    const ss = t.split(/(?<=[.!?]["”’)]*)\s+/).filter(s => /[A-Za-z0-9]/.test(s));
    blocks.push(ss.length);
    ss.forEach(s => all.push({ s, n: s.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length }));
  });
  const words = all.reduce((x, y) => x + y.n, 0);
  const longest = all.reduce((m, x) => Math.max(m, x.n), 0);
  const over = all.filter(x => x.n > LIM).sort((x, y) => y.n - x.n);
  const longPar = blocks.filter(n => n > PAR).length;
  $('#ste-live').innerHTML = `<div class="live ${over.length || longPar ? 'fail' : 'pass'}">` +
    `<div><b>${all.length}</b><span>sentences checked</span></div>` +
    `<div><b>${(words / all.length).toFixed(1)}</b><span>words in an average sentence</span></div>` +
    `<div><b>${longest}</b><span>words in the longest sentence. The limit is ${LIM}.</span></div>` +
    `<div><b>${over.length}</b><span>sentences with more than ${LIM} words</span></div>` +
    `<div><b>${longPar}</b><span>paragraphs with more than ${PAR} sentences</span></div></div>` +
    (over.length ? `<details><summary>Show the longest sentences</summary><ol>${over.slice(0, 8).map(x => `<li>${esc(x.s)} <em>(${x.n} words)</em></li>`).join('')}</ol></details>` : '');
}
$('#btn-style').addEventListener('click', () => { steCheck(); openDlg($('#dlg-style')); });

/* ================= events ================= */
scene.addEventListener('click', e => {
  const b = e.target.closest('.garment');
  if (b) openPiece(b.dataset.id, b);
});
$('#btn-start').addEventListener('click', () => {
  const id = seen.size >= ORDER.length ? '1' : (ORDER.find(i => !seen.has(i)) || '1');
  openPiece(id, $(`.garment[data-id="${id}"]`, scene));
});
panel.addEventListener('click', e => {
  const nav = e.target.closest('[data-nav]');
  if (nav) { step(+nav.dataset.nav); return; }
  const node = e.target.closest('.dgm [data-i]');
  if (node) { stopPlay(); selectNode(node); return; }
  const pl = e.target.closest('.play');
  if (pl) { playFigure(pl); return; }
  const sw = e.target.closest('.sw');
  if (sw) { const to = sw.dataset.id; swap(to, PAGES.indexOf(to) > PAGES.indexOf(cur) ? 1 : -1); return; }
  if (e.target.closest('#btn-back')) closePanel();
});
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  if (e.target.closest && e.target.closest('[contenteditable="true"]')) return;
  if (panel.hidden) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); step(1); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
  else if (e.key === 'Escape') closePanel();
});
[['#who', 'pw-who'], ['#sid', 'pw-sid'], ['#course', 'pw-course']].forEach(([s, k]) => {
  const el = $(s);
  const v = store.get(k, null); if (v) el.textContent = v;
  el.addEventListener('input', () => store.set(k, el.textContent));
  el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
});

/* ================= boot ================= */
buildScene();
$$('#intro>[data-r]').forEach((el, i) => el.style.setProperty('--i', i));
refreshProgress();

const startId = (location.hash.match(/^#\/(\w+)$/) || [])[1];
if (startId && PAGES.includes(startId)) {
  stage.classList.add('open', 'settled');
  intro.hidden = true; scene.hidden = true; panel.hidden = false; stage.dataset.view = 'panel';
  paintPanel(startId, 'open');
} else if (reduced) {
  stage.classList.add('open', 'settled');
} else {
  setTimeout(() => stage.classList.add('open'), 500);
  setTimeout(() => stage.classList.add('settled'), 4200);
}
})();
