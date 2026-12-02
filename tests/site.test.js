import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const appUrl = new URL('../app.js', import.meta.url);
const htmlUrl = new URL('../index.html', import.meta.url);

test('every statically referenced app element exists in the HTML document', async () => {
  const [app, html] = await Promise.all([
    readFile(appUrl, 'utf8'),
    readFile(htmlUrl, 'utf8')
  ]);
  const referenced = new Set([...app.matchAll(/\$\('([^']+)'\)/g)].map(match => match[1]));
  const declared = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  const missing = [...referenced].filter(id => !declared.has(id));
  assert.deepEqual(missing, [], `Missing HTML element IDs: ${missing.join(', ')}`);
});

test('planet selector cards support keyboard interaction', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.match(app, /card\.setAttribute\('role','button'\)/);
  assert.match(app, /card\.tabIndex=0/);
  assert.match(app, /card\.addEventListener\('keydown'/);
});

test('simulation pauses when the browser tab is hidden', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.match(app, /document\.addEventListener\('visibilitychange'/);
  assert.match(app, /flight\.status='paused'/);
});


test('all buttons expose an accessible name', async () => {
  const html = await readFile(htmlUrl, 'utf8');
  const buttons = [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)];
  const unnamed = buttons.filter(([, attributes, contents]) => {
    const visibleText = contents.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, '').trim();
    return !/\baria-label\s*=/.test(attributes) && !/\btitle\s*=/.test(attributes) && !visibleText;
  });
  assert.equal(unnamed.length, 0, 'Every button must have visible text or an accessible label');
});

test('every internal navigation link targets an existing section', async () => {
  const html = await readFile(htmlUrl, 'utf8');
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  const targets = [...html.matchAll(/\bhref="#([^"]+)"/g)].map(match => match[1]);
  const missing = [...new Set(targets.filter(target => !ids.has(target)))];
  assert.deepEqual(missing, [], `Broken internal links: ${missing.join(', ')}`);
});

test('form controls have explicit labels or accessible names', async () => {
  const html = await readFile(htmlUrl, 'utf8');
  const controls = [...html.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)];
  const unlabeled = controls.filter(([, tag, attributes]) => {
    const id = attributes.match(/\bid="([^"]+)"/)?.[1];
    const hasLabel = id && new RegExp(`<label[^>]*\\bfor=["']${id}["']`, 'i').test(html);
    return !hasLabel && !/\baria-label\s*=/.test(attributes);
  }).map(([, tag, attributes]) => `${tag} ${attributes.match(/\bid="([^"]+)"/)?.[1] || '(no id)'}`);
  assert.deepEqual(unlabeled, [], `Unlabeled controls: ${unlabeled.join(', ')}`);
});


test('3D renderer failure provides a readable non-blocking fallback', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.match(app, /catch\(error\)\{el\.classList\.add\('scene-unavailable'\)/);
  assert.match(app, /fallback\.setAttribute\('role','status'\)/);
  assert.match(app, /flight controls and telemetry remain accessible/);
});



test('generated planet cards expose an accessible name and keyboard support', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.ok(app.includes("card.setAttribute('aria-label',`Select ${b.name} for the landing simulation`)"));
  assert.ok(app.includes("if(e.key==='Enter'||e.key===' ')"));
  assert.ok(app.includes('card.tabIndex=0'));
});

test('language switch updates its accessible state and language label', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.ok(app.includes("sw.setAttribute('aria-checked',String(currentLanguage==='tk'))"));
  assert.ok(app.includes("sw.setAttribute('aria-label',currentLanguage==='en'?'Switch to Turkmen':'Switch to English')"));
});


test('document exposes language, responsive viewport, title and description metadata', async () => {
  const html = await readFile(htmlUrl, 'utf8');
  assert.match(html, /<html lang="tk">/);
  assert.match(html, /<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">/);
  assert.match(html, /<meta name="description" content="[^"]+">/);
  assert.match(html, /<title>ORBITAL — Planetary Landing Simulator<\/title>/);
});

test('external links opened in a new tab prevent opener access', async () => {
  const html = await readFile(htmlUrl, 'utf8');
  const links = [...html.matchAll(/<a\b([^>]*target="_blank"[^>]*)>/gi)];
  const unsafe = links.filter(([, attributes]) => !/\brel="[^"]*noopener[^"]*"/i.test(attributes));
  assert.equal(unsafe.length, 0, 'External target=_blank links must include rel=noopener');
});


test('offscreen 3D scenes stop rendering and disconnect observers on teardown', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.match(app, /new IntersectionObserver\(entries=>\{isVisible=entries\.some\(entry=>entry\.isIntersecting\)/);
  assert.match(app, /const startAnimation=\(\)=>\{if\(!disposed&&!document\.hidden&&isVisible&&!raf\)raf=requestAnimationFrame\(animate\);\}/);
  assert.match(app, /if\(visibilityObserver\)visibilityObserver\.disconnect\(\)/);
});


test('offscreen scenes cancel animation frames instead of polling continuously', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.match(app, /const startAnimation=\(\)=>\{if\(!disposed&&!document\.hidden&&isVisible&&!raf\)raf=requestAnimationFrame\(animate\);\}/);
  assert.match(app, /if\(raf\)\{cancelAnimationFrame\(raf\);raf=0;\}/);
  assert.match(app, /document\.removeEventListener\('visibilitychange',onVisibilityChange\)/);
});


test('flight animation is scheduled only for active descent', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.match(app, /function startFlightLoop\(\)\{if\(!flightRaf&&flight\.status==='running'\)/);
  assert.match(app, /function stopFlightLoop\(\)\{if\(flightRaf\)cancelAnimationFrame\(flightRaf\)/);
  assert.match(app, /flight\.status='paused';stopFlightLoop\(\)/);
  assert.ok(!app.endsWith('requestAnimationFrame(frame);'));
});

test('lander view is synchronized after selecting, reconfiguring or resetting a world', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.ok((app.match(/if\(scene3d\)scene3d\.update\(flight\)/g) || []).length >= 4);
});


test('changing fuel or engine while paused restores a startable ready state', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.match(app, /function reconfigureFlight\(fuel,engine\)\{stopFlightLoop\(\);flight=createFlight\(flight\.body,fuel,engine\)/);
  assert.match(app, /if\(flight\.status!=='running'\)reconfigureFlight\(Number\(e\.target\.value\),\$\('engine-select'\)\.value\)/);
  assert.match(app, /if\(flight\.status!=='running'\)reconfigureFlight\(Number\(\$\('fuel-range'\)\.value\),\$\('engine-select'\)\.value\)/);
});


test('3D scene resizing has a fallback when ResizeObserver is unavailable', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.match(app, /const resize=typeof ResizeObserver==='function'\?new ResizeObserver\(resizeScene\):null/);
  assert.match(app, /else window\.addEventListener\('resize',resizeScene\)/);
  assert.match(app, /else window\.removeEventListener\('resize',resizeScene\)/);
});


test('WebGL fallback copy is available in Turkmen and English', async () => {
  const app = await readFile(appUrl, 'utf8');
  assert.match(app, /fallback\.dataset\.fallbackEn=/);
  assert.match(app, /fallback\.dataset\.fallbackTk=/);
  assert.match(app, /document\.querySelectorAll\('\.scene-fallback'\)/);
});

test('hero integration-step metric matches the physics engine and both translations', async () => {
  const [html, app, physics] = await Promise.all([
    readFile(htmlUrl, 'utf8'),
    readFile(appUrl, 'utf8'),
    readFile(new URL('../physics.js', import.meta.url), 'utf8')
  ]);
  assert.match(html, /<strong>1\/120 <i>s<\/i><\/strong><small>IŇ ULY FIZIKI ÄDIM<\/small>/);
  assert.doesNotMatch(html, /≤120 <i>Hz<\/i>/);
  assert.match(app, /'MAX INTEGRATION STEP'/);
  assert.match(app, /'IŇ ULY FIZIKI ÄDIM'/);
  assert.match(physics, /MAX_INTEGRATION_STEP=1\/120/);
});


test('physics lessons define the variables used in each displayed equation in both languages', async () => {
  const app = await readFile(appUrl, 'utf8');
  const html = await readFile(htmlUrl, 'utf8');
  for (const symbol of ['G —', 'M —', 'R —', 'h —', 'ṁ', 'Isp', 'g₀', 'Cd', 'Δv', 'm₀', 'm₁', 'q —']) {
    assert.ok(app.includes(symbol) || html.includes(symbol), `Missing equation variable explanation: ${symbol}`);
  }
  assert.match(app, /G is the gravitational constant, M the body’s mass/);
  assert.match(app, /F is thrust, ṁ propellant mass flow/);
  assert.match(app, /D is drag force, ρ density/);
  assert.match(app, /Δv is the velocity change, m₀ initial mass/);
  assert.match(app, /q is dynamic pressure, ρ density/);
});


test('physics experiment exposes accessible world and altitude controls with live outputs', async () => {
  const html = await readFile(htmlUrl, 'utf8');
  const app = await readFile(appUrl, 'utf8');
  for (const id of ['experiment-world', 'experiment-altitude', 'experiment-gravity', 'experiment-density', 'experiment-change']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /aria-live="polite"/);
  assert.match(app, /function updatePhysicsExperiment\(\)/);
  assert.match(app, /gravityAt\(body,altitude\)/);
  assert.match(app, /densityAt\(body,altitude\)/);
  assert.match(app, /updatePhysicsExperiment\(\);/);
});


test('inverse-square knowledge check gives feedback for a correct and missing answer', async () => {
  const html = await readFile(htmlUrl, 'utf8');
  const app = await readFile(appUrl, 'utf8');
  assert.match(html, /id="gravity-answer"/);
  assert.match(html, /id="gravity-check-button"/);
  assert.match(html, /id="gravity-check-feedback" role="status"/);
  assert.match(app, /function checkGravityAnswer\(\)/);
  assert.match(app, /answer==='quarter'/);
  assert.match(app, /Choose an answer first/);
});
