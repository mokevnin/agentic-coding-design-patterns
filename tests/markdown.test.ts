import assert from 'node:assert/strict';
import { test } from 'node:test';

import { titleOf } from '../src/book/loader.ts';
import { renderChapter } from './render.ts';

const BASE = '/agentic-coding-design-patterns';

test('links between files become page URLs', async () => {
  const html = await renderChapter(
    '[a](grilling.md) [b](quality-gates.md#правило) [c](README.md) [d](SUMMARY.md) [e](../en/grilling.md) [f](../assets/og/ru.png) [g](https://example.org/x.md) [h](#here)',
    'ru/preface.md'
  );
  const links = [...html.matchAll(/href="([^"]+)"/g)].map((match) => decodeURI(match[1]));
  assert.deepEqual(links, [
    `${BASE}/ru/grilling.html`,
    `${BASE}/ru/quality-gates.html#правило`,
    `${BASE}/ru/`,
    `${BASE}/ru/SUMMARY.html`,
    `${BASE}/en/grilling.html`,
    `${BASE}/assets/og/ru.png`,
    'https://example.org/x.md',
    '#here'
  ]);
});

test('the language picker links to the locale home pages', async () => {
  assert.match(await renderChapter('[English](en/)', 'README.md'), /patterns\/en\/"/);
});

test('a link to a missing chapter is an error', async () => {
  await assert.rejects(renderChapter('[a](no-such-chapter.md)', 'ru/preface.md'), /broken link/);
});

test('a mermaid fence becomes a diagram element with its source intact', async () => {
  const html = await renderChapter(
    '```mermaid\nflowchart TB\n  a["x<br/>y"] --> b\n```',
    'ru/x.md'
  );
  assert.match(
    html,
    /<mermaid-diagram [^>]*code="flowchart TB&#10; {2}a\[&quot;x&lt;br\/&gt;y&quot;\] --&gt; b"/
  );
});

test('the title moves out of the text and heading ids stay stable', async () => {
  const source = '# `Память` проекта\n\n## Ещё «пример»\n\n### Пример\n\n### Пример\n';
  assert.equal(titleOf(source), 'Память проекта');
  const html = await renderChapter(source, 'ru/x.md');
  assert.doesNotMatch(html, /<h1/);
  assert.deepEqual(
    [...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]),
    ['ещё-«пример»', 'пример', 'пример-1']
  );
});
