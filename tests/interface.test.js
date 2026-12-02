import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [html, app, css, physics, readme] = await Promise.all([
  readFile(new URL('index.html', root), 'utf8'),
  readFile(new URL('app.js', root), 'utf8'),
  readFile(new URL('styles.css', root), 'utf8'),
  readFile(new URL('physics.js', root), 'utf8'),
  readFile(new URL('README.md', root), 'utf8')
]);

test('document declares language, responsive viewport and a descriptive title', () => {
  assert.match(html, /<html\s+lang="tk"/);
  assert.match(html, /name="viewport"[^>]*width=device-width/);
  assert.match(html, /<title>ORBITAL — Planetary Landing Simulator<\/title>/);
});

test('document IDs are unique', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, 'duplicate HTML id found');
});

test('all simulator controls have stable IDs and associated labels', () => {
  for (const id of ['body-select', 'fuel-range', 'engine-select', 'throttle-range', 'pitch-range']) {
    assert.match(html, new RegExp('\\bid="' + id + '"'));
    assert.match(html, new RegExp('for="' + id + '"'));
  }
});

test('interactive planet cards support pointer and keyboard activation', () => {
  assert.match(app, /card\.setAttribute\('role','button'\)/);
  assert.match(app, /card\.tabIndex=0/);
  assert.match(app, /card\.addEventListener\('keydown'/);
  assert.match(app, /e\.key==='Enter'\|\|e\.key===' '/);
});

test('language switch and mobile navigation expose their state accessibly', () => {
  assert.match(html, /id="language-switch"[^>]*role="switch"/);
  assert.match(html, /id="menu-toggle"[^>]*aria-expanded="false"/);
  assert.match(app, /setAttribute\('aria-expanded',String\(open\)\)/);
  assert.match(app, /document\.documentElement\.lang=currentLanguage/);
});

test('WebGL failure preserves a readable fallback message', () => {
  assert.match(app, /scene-fallback/);
  assert.match(app, /role','status'/);
  assert.match(app, /flight controls and telemetry remain accessible/);
});

test('layout supports narrow screens and reduced-motion preferences', () => {
  assert.match(css, /@media\s*\(max-width:\s*560px\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});

test('methodology explains idealized attitude input in both languages', () => {
  assert.match(html, /<strong>04<\/strong>/);
  assert.match(app, /Planar attitude response uses a simplified bounded-torque controller/);
  assert.match(app, /Dolandyryş çaklamalary/);
  assert.match(readme, /not a full 6-DOF rigid-body model/);
  assert.match(app, /SPHERICAL MODEL GRAVITY/);
});

test('mobile controls use larger touch targets and readable telemetry', () => {
  assert.match(css, /\.language-switch\{height:44px\}/);
  assert.match(css, /\.menu-toggle\{width:44px;height:44px\}/);
  assert.match(css, /\.viewport-controls button\{width:40px;height:40px\}/);
  assert.match(css, /\.telemetry-grid small\{font-size:7px/);
});

test('physics model explicitly distinguishes gas-giant probes from solid landings', () => {
  assert.match(physics, /solid===false/);
  assert.match(physics, /probe-lost/);
  assert.match(html, /2D hereket we tekizlikdäki egiliş modeli/);
  assert.match(html, /id="attitude"/);
});
