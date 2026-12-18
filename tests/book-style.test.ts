import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

import { createMarkdownRenderer } from 'vitepress';
import { describe } from '../book/.vitepress/seo.ts';
import { toolProfile } from '../book/.vitepress/tool-profile.ts';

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
  const md = await createMarkdownRenderer(process.cwd(), {
    config: (renderer) => {
      renderer.use(toolProfile);
    }
  });
  const source = '# Example\n\nFirst paragraph.';
  for (const [locale, expected] of [
    ['ru', '2 января'],
    ['es', '2 de enero'],
    ['en', 'January 2']
  ]) {
    const page = { relativePath: `${locale}/example.md` };
    const html = await md.renderAsync(
      `---\nkind: tool\nchecked_on: 2025-01-02\nchecked_against: https://example.org/\n---\n${source}`,
      page
    );
    assert.ok(html.includes('<time datetime="2025-01-02">' + expected), html);
    assert.equal(describe(html, []), 'First paragraph.');
    assert.doesNotMatch(
      await md.renderAsync(source, { relativePath: page.relativePath }),
      /<time /
    );
  }
});
