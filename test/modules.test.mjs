// Every FlowCore web module loads in Node and exposes what the apps import.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const util = await import('../web/js/util.js');
const glyphs = await import('../web/js/ui/glyphs.js');

test('util exports the helpers the apps use', () => {
  for (const k of ['ftIn', 'inch', 'parseLen', 'money', 'num', 'uid', 'clamp', 'deg', 'rad', 'esc', 'deepClone', 'debounce', 'getPath', 'setPath', 'todayISO'])
    assert.equal(typeof util[k], 'function', k);
});

test('esc escapes HTML', () => assert.equal(util.esc(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'));

test('glyph set holds every icon RailFlow, StairFlow and TrackFlow draw', () => {
  for (const k of ['dup', 'down', 'x', 'save', 'stairs', 'gate', 'flag', 'mirror', 'cart'])
    assert.ok(glyphs.GLYPHS.includes(k), k);
  assert.match(glyphs.icon('dup'), /^<svg class="i"/);
  assert.equal(glyphs.icon('nope'), '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"></svg>');
});

test('web modules only import inside FlowCore (no reaching into an app)', () => {
  for (const f of ['util.js', 'ui/dialogs.js', 'ui/forms.js', 'ui/glyphs.js']) {
    const src = readFileSync(new URL(`../web/js/${f}`, import.meta.url), 'utf8');
    for (const [, p] of src.matchAll(/from '([^']+)'/g))
      assert.ok(['../util.js', './util.js', './glyphs.js'].includes(p), `${f} imports ${p}`);
  }
});

test('VERSION is semver', () => assert.match(readFileSync(new URL('../VERSION', import.meta.url), 'utf8').trim(), /^\d+\.\d+\.\d+$/));
