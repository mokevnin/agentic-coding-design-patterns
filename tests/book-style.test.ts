import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { describe } from '../src/book/seo.ts';
import { renderChapter } from './render.ts';

test('chapters describe tools without release numbers or links to pinned revisions', () => {
  const releaseNumber = /(?<![\w.])v?\d+\.\d+\.\d+(?!\w|\.\d)/;
  const releaseLink =
    /https?:\/\/github\.com\/[^/\s]+\/[^/\s]+\/(?:releases\/tag\/|commit\/|(?:blob|tree)\/(?:[a-f\d]{7,40}|v?\d+(?:\.\d+)*[\w.-]*)\/)/i;
  for (const locale of ['ru', 'en', 'es']) {
    const root = `book/${locale}`;
    for (const file of readdirSync(root).filter((entry) => entry.endsWith('.md'))) {
      const path = `${root}/${file}`;
      const markdown = readFileSync(path, 'utf8');
      const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, '');
      assert.doesNotMatch(body, releaseNumber, path);
      assert.doesNotMatch(markdown, releaseLink, path);
    }
  }
});

test('tool profiles render their own verification date without changing the description', async () => {
  const source = '# Example\n\nFirst paragraph.';
  const frontmatter = {
    kind: 'tool',
    checked_on: '2025-01-02',
    checked_against: 'https://example.org/'
  };
  for (const [locale, expected] of [
    ['ru', '2 января'],
    ['es', '2 de enero'],
    ['en', 'January 2']
  ]) {
    const page = `${locale}/openspec.md`;
    const html = await renderChapter(source, page, frontmatter);
    assert.ok(html.includes('<time datetime="2025-01-02">' + expected), html);
    assert.equal(describe(html, []), 'First paragraph.');
    assert.doesNotMatch(await renderChapter(source, page), /<time /);
  }
});
