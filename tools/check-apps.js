/* Checks the hub and the apps against STANDARD.md, on a phone-sized screen.
 *   node tools/check-apps.js            every page
 *   node tools/check-apps.js reloj      one app (use "hub" for the hub)
 * Needs Playwright. It opens each page as guest: no token, nothing saved.
 * It sees the first screen of each app; games and results need a look by hand. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const apps = fs.readdirSync(ROOT).filter(d => d !== 'shared' && fs.existsSync(path.join(ROOT, d, 'index.html'))).sort();
const only = process.argv[2];
const pages = ['hub', ...apps].filter(p => !only || p === only);
if (!pages.length) { console.error('No such app: ' + only); process.exit(2); }

const server = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});

/* runs in the page */
function measure(isHub) {
  const out = [], bad = (rule, what) => out.push(rule + ': ' + what);
  const list = a => [...new Set(a)].slice(0, 6).join(', ') + (new Set(a).size > 6 ? '… (' + new Set(a).size + ')' : '');
  const seen = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const name = e => '"' + (e.textContent.trim() || e.getAttribute('aria-label') || e.id || e.className).slice(0, 24) + '"';

  if (document.documentElement.lang !== 'es') bad('language', 'opens with lang="' + document.documentElement.lang + '"');
  for (const [sel, f] of [['link[rel=stylesheet]', 'style.css'], ['script[src]', 'theme.js']]) {
    const u = [...document.querySelectorAll(sel)].map(e => e.getAttribute('href') || e.getAttribute('src')).find(x => x.includes('shared/' + f));
    if (!u) bad('shared files', 'does not load shared/' + f); else if (!/\?v=\d{8}-\d{4}$/.test(u)) bad('shared files', f + ' has no ?v=');
  }
  if (!isHub) {
    const h = document.querySelector('header'), t = document.querySelector('header h1');
    if (!h || !t) bad('header', 'missing'); else {
      const hh = Math.round(h.getBoundingClientRect().height);
      if (getComputedStyle(h).position !== 'sticky') bad('header', 'does not stay on top');
      if (hh !== 53) bad('header', hh + 'px high, not 52 + border');
      if (t.scrollWidth > t.clientWidth) bad('header', 'title cut short');
    }
  }
  if (document.documentElement.scrollWidth > innerWidth) bad('sideways scroll', document.documentElement.scrollWidth + 'px wide');
  const hid = [...document.querySelectorAll('.tab')].filter(e => { const p = e.parentElement.getBoundingClientRect(), r = e.getBoundingClientRect(); return seen(e) && r.right > p.right + 1; });
  if (hid.length) bad('tabs', 'out of sight: ' + list(hid.map(name)));

  const small = [...document.querySelectorAll('button,a,select,input:not([type=checkbox]):not([type=radio])')].filter(e => seen(e) && e.getBoundingClientRect().height < 39.5);
  if (small.length) bad('touch size', 'under 40px: ' + list(small.map(e => name(e) + ' ' + Math.round(e.getBoundingClientRect().height))));

  /* text: size, contrast on a plain background, emoji */
  const rgb = s => { const m = s.match(/^rgba?\(([^)]+)\)$/); if (!m) return null; const v = m[1].split(',').map(Number); return v.length < 4 ? [...v, 1] : v; };
  const lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const ground = e => { for (; e; e = e.parentElement) { const s = getComputedStyle(e), c = rgb(s.backgroundColor); if (!c || s.backgroundImage !== 'none') return null; if (c[3] === 1) return c; if (c[3] > 0) return null; } return null; };
  const tiny = [], pale = [], emoji = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const s = w.currentNode.nodeValue.trim(), e = w.currentNode.parentElement;
    if (!s || e.closest('svg,script,style,[aria-hidden=true]') || !seen(e)) continue;
    const c = getComputedStyle(e), px = parseFloat(c.fontSize), label = '"' + s.slice(0, 24) + '"';
    if (/\p{Emoji_Presentation}|\p{Extended_Pictographic}/u.test(s) && !e.closest('.pic-ok')) emoji.push(label);
    if (px < 12) tiny.push(label + ' ' + px + 'px');
    if (e.closest(':disabled')) continue;
    const a = rgb(c.color), b = ground(e); if (!a || !b || a[3] !== 1) continue;
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p), k = (x + .05) / (y + .05);
    if (k < (px >= 24 || (px >= 18.66 && c.fontWeight >= 700) ? 3 : 4.5)) pale.push(label + ' ' + k.toFixed(1));
  }
  if (tiny.length) bad('small text', list(tiny));
  if (pale.length) bad('contrast', list(pale));
  if (emoji.length) bad('emoji', list(emoji));
  return out;
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch();
  let total = 0;
  for (const p of pages) {
    const found = new Map(), add = (msg, theme) => found.set(msg, [...(found.get(msg) || []), theme]);
    const paper = {};
    for (const theme of ['light', 'dark']) {
      /* the device asks for the opposite theme, so the saved choice has to win */
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: theme === 'dark' ? 'light' : 'dark' });
      await ctx.addInitScript(t => localStorage.setItem('dash:theme', t), theme);
      const page = await ctx.newPage();
      page.on('pageerror', e => add('script error: ' + e.message, theme));
      await page.goto(base + (p === 'hub' ? '' : p + '/'));
      await page.waitForTimeout(500);
      for (const s of ['#cGuest', '.fam-btn.g']) {
        const g = page.locator(s).first();
        if (await g.count() && await g.isVisible()) await g.click();
      }
      await page.waitForTimeout(300);
      paper[theme] = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      for (const m of await page.evaluate(measure, p === 'hub')) add(m, theme);
      await ctx.close();
    }
    if (paper.light !== 'rgb(247, 246, 243)' || paper.dark !== 'rgb(20, 20, 18)') add('theme: ignores the saved choice', 'light');
    total += found.size;
    console.log('\n' + p + (found.size ? '' : '  ok'));
    for (const [m, t] of found) console.log('  - ' + m + (t.length === 1 && !m.startsWith('theme') ? '  [' + t[0] + ' only]' : ''));
  }
  await browser.close(); server.close();
  console.log('\n' + (total ? total + ' points to fix' : 'All pages meet the measured points'));
  process.exit(total ? 1 : 0);
})();
