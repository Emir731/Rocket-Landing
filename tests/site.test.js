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
