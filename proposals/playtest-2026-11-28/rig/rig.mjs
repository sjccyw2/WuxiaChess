// Playtest rig: one persistent headless Chromium per player, driven by short commands.
//
//   node rig.mjs start <id> <format> [WxH]     format: portrait | landscape | desktop
//   node rig.mjs <id> <command> [args...]      see `node rig.mjs <id> help`
//
// Between commands the page's animation frames are held (as for a background tab) so fifteen
// players can share a small machine; every command releases them, acts, settles, and holds again.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.RIG_HOME || path.join(HERE, 'state');
const GAME = process.env.RIG_URL || 'http://127.0.0.1:8000/';
fs.mkdirSync(path.join(BASE, 'sock'), { recursive: true });
const sockOf = id => path.join(BASE, 'sock', `${id}.sock`);

const HELP = `
Coordinates are CSS pixels from the top-left of the viewport. Every command prints a short result.

LOOKING
  shot [label]                  screenshot of the viewport -> prints the PNG path (open it with the Read tool).
                                Image pixels = CSS pixels, so a point you see in the image is the point you tap.
  gridshot [label]              the same with a labelled coordinate grid drawn over it (for aiming at the 3D board)
  crop x y w h [label]          one region at the device's full sharpness (phones 2x): for reading small print
  ui                            visible tappable things: text, centre x,y, size, and whether something covers them
  text [selector]               visible text of the topmost open dialog (or of the selector, or of the page)
  fontsizes                     the smallest font sizes in use on screen, with an example of each
  console                       console errors/warnings, page errors and failed requests since the last call
  status                        url, viewport, pages open
TOUCH / MOUSE (on a phone format the touch versions are used; on desktop the mouse)
  tap x y                       a tap (desktop: left click)
  tapText "text" [nth]          tap the centre of the nth visible element whose own text contains "text"
  dbl x y                       double tap / double click
  press x y [ms=700]            long press (touch hold, or mouse button held)
  drag x1 y1 x2 y2 [ms=400] [holdms=0]   drag a finger / the left mouse (hold still first for holdms)
  pinch cx cy fromGap toGap     two-finger pinch around cx,cy (phone formats only)
  rclick x y                    right click (desktop)
  hover x y                     move the mouse there (desktop)
  wheel x y dy                  mouse wheel at x,y (dy>0 scrolls down / zooms out)
  key Name [count]              a key press, e.g. Escape Enter Space Tab Shift+Tab ArrowUp e 1 ?
  type "text"                   type text
TIME / PAGE
  wait ms                       let the game run for ms milliseconds (animations, enemy turns, films)
  reload                        reload the page (like closing and reopening the tab)
  goto url                      open a url (relative urls are on the game server, e.g. game/  wiki/  game/?dev)
  back                          browser back (a phone's back gesture)
  rotate                        turn the phone (swap width and height)
  resize W H                    set the viewport size
  hide ms                       send the page to the background for ms (like locking the phone), then return
  newtab url                    open a second tab and switch to it;  page N  switches to tab N (0 = first)
  stop                          close the browser
`;

// ---------------------------------------------------------------- client
async function client(id, args) {
  const body = JSON.stringify({ args });
  const out = await new Promise((resolve, reject) => {
    const req = http.request({ socketPath: sockOf(id), path: '/', method: 'POST', headers: { 'content-type': 'application/json' }, timeout: 115000 }, res => {
      let d = ''; res.setEncoding('utf8'); res.on('data', c => d += c); res.on('end', () => resolve(d));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('rig command timed out (115 s)')); });
    req.end(body);
  });
  process.stdout.write(out.endsWith('\n') ? out : out + '\n');
}

// ---------------------------------------------------------------- server
const FORMATS = {
  portrait: { w: 390, h: 844, touch: true, dsf: 2 },
  landscape: { w: 844, h: 390, touch: true, dsf: 2 },
  desktop: { w: 1440, h: 900, touch: false, dsf: 1 },
};

async function server(id, format, size) {
  const f = { ...FORMATS[format] };
  if (!FORMATS[format]) throw new Error('format must be portrait, landscape or desktop');
  if (size) { const [w, h] = size.split('x').map(Number); f.w = w; f.h = h; }
  const shots = path.join(BASE, 'shots', id); fs.mkdirSync(shots, { recursive: true });
  const profile = path.join(BASE, 'profiles', id);
  const ua = f.touch
    ? 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
    : undefined;
  const ctx = await chromium.launchPersistentContext(profile, {
    headless: true,
    viewport: { width: f.w, height: f.h },
    deviceScaleFactor: f.dsf, isMobile: f.touch, hasTouch: f.touch, userAgent: ua,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
  });
  await ctx.addInitScript(`(() => {
    const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window);
    let paused = false, held = [], q = new Map(), seq = 1e9;
    window.requestAnimationFrame = cb => { if (!paused) return raf(cb); const id = ++seq; q.set(id, cb); return id; };
    window.cancelAnimationFrame = id => { if (q.has(id)) q.delete(id); else caf(id); };
    Object.defineProperty(window, '__rigPause', { value: on => {
      if (on === paused) return; paused = on;
      if (on) { held = document.getAnimations().filter(a => a.playState === 'running'); held.forEach(a => a.pause()); }
      else { held.forEach(a => { try { a.play(); } catch {} }); held = []; const cbs = [...q.values()]; q.clear(); cbs.forEach(cb => raf(cb)); }
    } });
  })();`);
  let pages = ctx.pages().length ? ctx.pages() : [await ctx.newPage()];
  let cur = 0;
  const logs = [];
  const wire = p => {
    p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver Message|build\/three\.js" and/.test(m.text())) logs.push(`[${m.type()}] ${m.text().slice(0, 400)}`); });
    p.on('pageerror', e => logs.push(`[pageerror] ${String(e).slice(0, 400)}`));
    p.on('requestfailed', r => logs.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText || ''}`));
    p.on('response', r => { if (r.status() >= 400) logs.push(`[http ${r.status()}] ${r.url()}`); });
    p.on('dialog', d => { logs.push(`[browser dialog ${d.type()}] ${d.message()}`); d.accept().catch(() => {}); });
  };
  pages.forEach(wire);
  ctx.on('page', p => { if (!pages.includes(p)) { pages.push(p); wire(p); } });
  const page = () => pages[cur];
  const cdps = new Map();
  const cdp = async () => { const p = page(); if (!cdps.has(p)) cdps.set(p, await ctx.newCDPSession(p)); return cdps.get(p); };
  // Between commands the page's animation frames and running CSS/Web animations are held, as a
  // browser does for a tab in the background; timers still run. Every command releases them first.
  const freeze = async on => { try { await page().evaluate(on => window.__rigPause && window.__rigPause(on), on); } catch {} };
  let n = fs.readdirSync(shots).reduce((m, f) => Math.max(m, parseInt(f, 10) || 0), 0);
  const shotPath = label => path.join(shots, `${String(++n).padStart(3, '0')}${label ? '-' + label.replace(/[^\w一-鿿-]+/g, '_').slice(0, 40) : ''}.png`);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const touch = async (type, points) => (await cdp()).send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], i) => ({ x, y, id: i, radiusX: 4, radiusY: 4, force: 1 })) });
  const num = v => { const x = Number(v); if (!Number.isFinite(x)) throw new Error(`not a number: ${v}`); return x; };

  async function run(args) {
    const [cmd, ...a] = args;
    const p = page();
    switch (cmd) {
      case 'help': return HELP;
      case 'shot': { const file = shotPath(a[0]); await p.screenshot({ path: file, scale: 'css', timeout: 60000 }); return file; }
      case 'gridshot': {
        await p.evaluate(() => {
          const g = document.createElement('div'); g.id = 'rig-grid'; g.setAttribute('popover', 'manual');
          g.style.cssText = 'position:fixed;inset:0;margin:0;padding:0;border:0;width:100vw;height:100vh;max-width:none;max-height:none;background:transparent;pointer-events:none;overflow:hidden';
          const W = innerWidth, H = innerHeight, step = W <= 500 || H <= 500 ? 50 : 100; let html = '';
          for (let x = step; x < W; x += step) html += `<div style="position:absolute;left:${x}px;top:0;bottom:0;border-left:1px solid rgba(255,0,255,.55)"></div><div style="position:absolute;left:${x + 2}px;top:2px;font:bold 10px/1 monospace;color:#f0f;background:rgba(255,255,255,.75)">${x}</div>`;
          for (let y = step; y < H; y += step) html += `<div style="position:absolute;top:${y}px;left:0;right:0;border-top:1px solid rgba(255,0,255,.55)"></div><div style="position:absolute;top:${y + 2}px;left:2px;font:bold 10px/1 monospace;color:#f0f;background:rgba(255,255,255,.75)">${y}</div>`;
          g.innerHTML = html; document.body.append(g); try { g.showPopover(); } catch { g.style.zIndex = 2147483647; }
        });
        const file = shotPath(a[0] || 'grid'); await p.screenshot({ path: file, scale: 'css', timeout: 60000 });
        await p.evaluate(() => document.getElementById('rig-grid')?.remove());
        return file;
      }
      case 'crop': { const [x, y, w, h] = a.slice(0, 4).map(num); const file = shotPath(a[4] || 'crop'); await p.screenshot({ path: file, clip: { x, y, width: w, height: h }, timeout: 60000 }); return file; }
      case 'ui': return await p.evaluate(() => {
        const sel = 'button, a[href], input, select, textarea, summary, [role=button], [role=tab], [role=link], [role=option], [role=checkbox], [role=switch], [tabindex]:not([tabindex="-1"]), [onclick], label';
        const out = []; const seen = new Set();
        const vis = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth ? r : null; };
        for (const el of document.querySelectorAll(sel)) {
          if (seen.has(el)) continue; seen.add(el);
          const r = vis(el); if (!r) continue;
          const t = (el.innerText || el.value || el.getAttribute('aria-label') || el.title || '').replace(/\s+/g, ' ').trim().slice(0, 50);
          const label = el.getAttribute('aria-label') || el.title || '';
          const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
          const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, cx)), Math.min(innerHeight - 1, Math.max(0, cy)));
          const covered = top && !(el === top || el.contains(top) || top.contains(el)) ? ' [covered]' : '';
          const dis = el.disabled || el.getAttribute('aria-disabled') === 'true' ? ' [disabled]' : '';
          const inert = el.closest('[inert]') ? ' [inert]' : '';
          out.push(`${cx},${cy}  ${Math.round(r.width)}x${Math.round(r.height)}  <${el.tagName.toLowerCase()}> ${t || '(no text)'}${label && label !== t ? ` {label: ${label}}` : ''}${dis}${covered}${inert}`);
        }
        return out.length ? out.slice(0, 120).join('\n') : '(nothing tappable found outside the 3D board)';
      });
      case 'text': return await p.evaluate(s => {
        let el = s ? document.querySelector(s) : null;
        if (!el) { const ds = [...document.querySelectorAll('dialog[open]')]; el = ds[ds.length - 1] || document.body; }
        return (el.innerText || '').replace(/\n{3,}/g, '\n\n').slice(0, 4000) || '(no text)';
      }, a[0] || null);
      case 'fontsizes': return await p.evaluate(() => {
        const sizes = new Map();
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const t = walker.currentNode; const txt = t.textContent.trim(); if (!txt) continue;
          const el = t.parentElement; const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
          if (r.width < 1 || r.height < 1 || s.visibility === 'hidden' || r.bottom < 0 || r.top > innerHeight || Number(s.opacity) < 0.05) continue;
          const fs = Math.round(parseFloat(s.fontSize) * 10) / 10;
          if (!sizes.has(fs)) sizes.set(fs, { n: 0, ex: txt.slice(0, 24) }); sizes.get(fs).n++;
        }
        return [...sizes.entries()].sort((a, b) => a[0] - b[0]).slice(0, 8).map(([k, v]) => `${k}px  x${v.n}  e.g. "${v.ex}"`).join('\n') || '(no text)';
      });
      case 'console': { const out = logs.splice(0).join('\n'); return out || '(nothing new)'; }
      case 'status': { const vp = p.viewportSize(); return `url ${p.url()}\nviewport ${vp.width}x${vp.height} (${f.touch ? 'touch' : 'mouse'})\ntab ${cur} of ${pages.length}`; }
      case 'tap': { const [x, y] = a.map(num); if (f.touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); return `tapped ${x},${y}`; }
      case 'tapText': {
        const r = await p.evaluate(([t, nth]) => {
          const all = [...document.querySelectorAll('body *')].filter(el => {
            const own = [...el.childNodes].filter(c => c.nodeType === 3).map(c => c.textContent).join('') + (el.value || '');
            if (!own.includes(t) && !(el.getAttribute('aria-label') || '').includes(t)) return false;
            const rr = el.getBoundingClientRect(); const s = getComputedStyle(el);
            return rr.width > 1 && rr.height > 1 && s.visibility !== 'hidden' && Number(s.opacity) > 0.05 && rr.bottom > 0 && rr.top < innerHeight && rr.right > 0 && rr.left < innerWidth;
          });
          const el = all[nth || 0]; if (!el) return null;
          const rr = el.getBoundingClientRect(); return { x: rr.left + rr.width / 2, y: rr.top + rr.height / 2, n: all.length };
        }, [a[0], Number(a[1] || 0)]);
        if (!r) return `no visible element with text "${a[0]}"`;
        if (f.touch) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y);
        return `tapped "${a[0]}" at ${Math.round(r.x)},${Math.round(r.y)} (${r.n} match${r.n > 1 ? 'es' : ''})`;
      }
      case 'dbl': { const [x, y] = a.map(num); if (f.touch) { await p.touchscreen.tap(x, y); await sleep(90); await p.touchscreen.tap(x, y); } else await p.mouse.dblclick(x, y); return `double ${x},${y}`; }
      case 'press': { const [x, y] = a.slice(0, 2).map(num); const ms = Number(a[2] || 700);
        if (f.touch) { await touch('touchStart', [[x, y]]); await sleep(ms); await touch('touchEnd', []); }
        else { await p.mouse.move(x, y); await p.mouse.down(); await sleep(ms); await p.mouse.up(); }
        return `held ${x},${y} for ${ms} ms`; }
      case 'drag': { const [x1, y1, x2, y2] = a.slice(0, 4).map(num); const ms = Number(a[4] || 400); const hold = Number(a[5] || 0); const steps = Math.max(6, Math.round(ms / 25));
        if (f.touch) {
          await touch('touchStart', [[x1, y1]]); if (hold) await sleep(hold);
          for (let i = 1; i <= steps; i++) { await touch('touchMove', [[x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps]]); await sleep(ms / steps); }
          await touch('touchEnd', []);
        } else {
          await p.mouse.move(x1, y1); await p.mouse.down(); if (hold) await sleep(hold);
          for (let i = 1; i <= steps; i++) { await p.mouse.move(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps); await sleep(ms / steps); }
          await p.mouse.up();
        }
        return `dragged ${x1},${y1} -> ${x2},${y2}`; }
      case 'pinch': { if (!f.touch) return 'pinch needs a phone format'; const [cx, cy, g1, g2] = a.map(num); const steps = 12;
        const pts = g => [[cx - g / 2, cy], [cx + g / 2, cy]];
        await touch('touchStart', pts(g1));
        for (let i = 1; i <= steps; i++) { await touch('touchMove', pts(g1 + (g2 - g1) * i / steps)); await sleep(30); }
        await touch('touchEnd', []); return `pinched ${g1} -> ${g2}`; }
      case 'rclick': { const [x, y] = a.map(num); await p.mouse.click(x, y, { button: 'right' }); return `right-clicked ${x},${y}`; }
      case 'hover': { const [x, y] = a.map(num); await p.mouse.move(x, y, { steps: 4 }); return `mouse at ${x},${y}`; }
      case 'wheel': { const [x, y, dy] = a.map(num); await p.mouse.move(x, y); await p.mouse.wheel(0, dy); return `wheel ${dy} at ${x},${y}`; }
      case 'key': { const k = a[0]; const c = Number(a[1] || 1); for (let i = 0; i < c; i++) { await p.keyboard.press(k === 'Space' ? ' ' : k); await sleep(60); } return `pressed ${k}${c > 1 ? ' x' + c : ''}`; }
      case 'type': await p.keyboard.type(a.join(' ')); return 'typed';
      case 'wait': { const ms = Math.min(100000, Number(a[0] || 1000)); await sleep(ms); return `waited ${ms} ms`; }
      case 'reload': await p.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }); await sleep(1500); return 'reloaded';
      case 'goto': { const u = new URL(a[0] || '', GAME).href; await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 60000 }); await sleep(1500); return `at ${u}`; }
      case 'back': await p.goBack({ timeout: 15000 }).catch(() => {}); await sleep(800); return `back; now ${p.url()}`;
      case 'rotate': { const vp = p.viewportSize(); await p.setViewportSize({ width: vp.height, height: vp.width }); await sleep(800); return `viewport ${vp.height}x${vp.width}`; }
      case 'resize': { const [w, h] = a.map(num); await p.setViewportSize({ width: w, height: h }); await sleep(800); return `viewport ${w}x${h}`; }
      case 'hide': { const ms = Number(a[0] || 3000); const blank = await ctx.newPage(); await blank.bringToFront(); await sleep(ms); await p.bringToFront(); await blank.close(); pages = pages.filter(x => x !== blank); await sleep(500); return `was hidden for ${ms} ms`; }
      case 'newtab': { const np = await ctx.newPage(); if (!pages.includes(np)) { pages.push(np); wire(np); } cur = pages.indexOf(np); await np.goto(new URL(a[0] || 'game/', GAME).href, { waitUntil: 'domcontentloaded' }); await sleep(1500); return `tab ${cur} open at ${np.url()}`; }
      case 'page': { const i = Number(a[0]); if (!pages[i]) return `no tab ${i}`; await freeze(false); cur = i; await pages[i].bringToFront(); return `now on tab ${i}: ${pages[i].url()}`; }
      case 'eval': { const r = await p.evaluate(a.join(' ')); return typeof r === 'string' ? r : JSON.stringify(r, null, 1); }
      default: return `unknown command "${cmd}". Try: help`;
    }
  }

  let busy = Promise.resolve();
  const srv = http.createServer((req, res) => {
    let body = ''; req.on('data', c => body += c);
    req.on('end', () => {
      busy = busy.then(async () => {
        let out;
        try {
          const { args } = JSON.parse(body);
          if (args[0] === 'stop') { res.end('stopped\n'); await ctx.close().catch(() => {}); srv.close(); try { fs.unlinkSync(sockOf(id)); } catch {} process.exit(0); }
          await freeze(false);
          out = await run(args);
          const settle = ['shot', 'crop', 'ui', 'text', 'fontsizes', 'console', 'status', 'help', 'wait'].includes(args[0]) ? 0 : 350;
          if (settle) await sleep(settle);
        } catch (e) { out = `error: ${String(e.message || e).split('\n')[0]}`; }
        if (!process.env.RIG_NOFREEZE) await freeze(true);
        res.end(String(out));
      });
    });
  });
  try { fs.unlinkSync(sockOf(id)); } catch {}
  srv.listen(sockOf(id), async () => {
    await page().goto(GAME, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await sleep(1500);
    if (!process.env.RIG_NOFREEZE) await freeze(true);
    fs.writeFileSync(path.join(BASE, 'sock', `${id}.ready`), String(process.pid));
  });
}

// ---------------------------------------------------------------- main
const [first, ...rest] = process.argv.slice(2);
if (first === 'start') {
  const [id, format, size] = rest;
  if (!id || !format) { console.log('usage: node rig.mjs start <id> <portrait|landscape|desktop> [WxH]'); process.exit(1); }
  const ready = path.join(BASE, 'sock', `${id}.ready`); try { fs.unlinkSync(ready); } catch {}
  const log = fs.openSync(path.join(BASE, `${id}.log`), 'a');
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), '__serve', id, format, size || ''], { detached: true, stdio: ['ignore', log, log], env: process.env });
  child.unref();
  for (let i = 0; i < 120 && !fs.existsSync(ready); i++) await new Promise(r => setTimeout(r, 500));
  console.log(fs.existsSync(ready) ? `rig ${id} ready (${format}${size ? ' ' + size : ''}); the front page is open. Try: node rig.mjs ${id} shot` : `rig ${id} did not start; see ${path.join(BASE, id + '.log')}`);
  process.exit(0);
} else if (first === '__serve') {
  server(rest[0], rest[1], rest[2] || null).catch(e => { console.error(e); process.exit(1); });
} else if (first && rest.length) {
  client(first, rest).catch(e => { console.log(`error: ${e.message}. Is the rig running? Start it with: node rig.mjs start ${first} <format>`); process.exit(1); });
} else if (first) {
  client(first, ['help']).catch(() => console.log(HELP));
} else console.log(HELP);
