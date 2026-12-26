import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';

import {
  describe,
  type HeadTag,
  pageHead,
  replaceMetadata,
  sitemapItem,
  truncate
} from '../src/book/seo.ts';
import { LOCALES, MOVED_PAGES } from '../src/book/site.ts';

const ROOT = 'https://mokevnin.github.io/agentic-coding-design-patterns/';

const find = (head: HeadTag[], attributes: Record<string, string>) =>
  head.find(({ attrs = {} }) =>
    Object.entries(attributes).every(([key, value]) => attrs[key] === value)
  )?.attrs;

const chapter = {
  locale: 'ru',
  page: 'grilling',
  title: 'Гриллинг',
  description: 'Суть.',
  translations: ['ru', 'en']
} as const;

test('the description is the first paragraph of the preferred section', () => {
  const html =
    '<p>Lead.</p>' +
    '<h2 id="problem">Problem</h2><p>The problem.</p>' +
    '<div class="sl-heading-wrapper"><h2 id="intent">Intent</h2><a href="#intent"></a></div>' +
    '<p><em>A note.</em></p><p>The intent.</p>';
  assert.equal(describe(html, ['intent', 'problem']), 'The intent.');
  assert.equal(describe(html, ['propósito', 'problem']), 'The problem.');
});

test('a section without a paragraph does not borrow one from the next', () => {
  const html = '<h2 id="intent">Intent</h2><ul></ul><h2 id="next">Next</h2><p>Other.</p>';
  assert.equal(describe(html, ['intent']), '');
});

test('without a listed section the description skips an all-italic note', () => {
  const html = '<p><em>Checked on 2026-11-01.</em></p><p>What it is.</p>';
  assert.equal(describe(html, ['intent']), 'What it is.');
});

test('a long description is cut on a word boundary', () => {
  const result = truncate(`${'word '.repeat(40)}end`);
  assert.ok(result.length <= 160, String(result.length));
  assert.match(result, /word…$/);
});

test('head tags carry the description, canonical, hreflang and x-default links', () => {
  const head = pageHead(chapter);
  assert.equal(find(head, { name: 'description' })?.content, 'Суть.');
  assert.equal(find(head, { property: 'og:description' })?.content, 'Суть.');
  assert.equal(find(head, { rel: 'canonical' })?.href, `${ROOT}ru/grilling.html`);
  assert.equal(find(head, { hreflang: 'en' })?.href, `${ROOT}en/grilling.html`);
  assert.equal(find(head, { hreflang: 'x-default' })?.href, `${ROOT}en/grilling.html`);
  assert.equal(find(head, { hreflang: 'es' }), undefined);
  assert.equal(find(head, { property: 'og:image' })?.content, `${ROOT}assets/og/ru.png`);
});

test('a page with no description falls back to the site description', () => {
  const head = pageHead({ ...chapter, description: '' });
  assert.match(String(find(head, { name: 'description' })?.content), /^Design patterns/);
});

test("the book's metadata replaces Starlight's and leaves other tags alone", () => {
  const head = replaceMetadata(
    [
      { tag: 'title', content: 'Home | Book' },
      { tag: 'meta', attrs: { name: 'description', content: 'old' } },
      { tag: 'meta', attrs: { property: 'og:url', content: 'old' } },
      { tag: 'link', attrs: { rel: 'canonical', href: 'old' } },
      { tag: 'link', attrs: { rel: 'sitemap', href: '/sitemap-index.xml' } }
    ],
    { ...chapter, page: 'README' }
  );
  assert.ok(!JSON.stringify(head).includes('"old"'));
  assert.ok(find(head, { rel: 'sitemap' }));
  assert.equal(head[0].content, 'Agentic Design Patterns');
  assert.equal(find(head, { rel: 'canonical' })?.href, `${ROOT}ru/`);
  assert.equal(find(head, { hreflang: 'x-default' })?.href, ROOT);
});

test('the sitemap lists canonical URLs', () => {
  const links = (page: string) => [
    { lang: 'en', url: ROOT },
    { lang: 'en', url: `${ROOT}en${page}` },
    { lang: 'ru', url: `${ROOT}ru${page}` }
  ];
  assert.deepEqual(sitemapItem({ url: `${ROOT}ru/grilling`, links: links('/grilling').slice(1) }), {
    url: `${ROOT}ru/grilling.html`,
    links: [
      { lang: 'en', url: `${ROOT}en/grilling.html` },
      { lang: 'ru', url: `${ROOT}ru/grilling.html` },
      { lang: 'x-default', url: `${ROOT}en/grilling.html` }
    ]
  });
  assert.deepEqual(sitemapItem({ url: `${ROOT}ru`, links: links('') }), {
    url: `${ROOT}ru/`,
    links: [
      { lang: 'en', url: `${ROOT}en/` },
      { lang: 'ru', url: `${ROOT}ru/` },
      { lang: 'x-default', url: ROOT }
    ]
  });
  assert.equal(sitemapItem({ url: ROOT, links: links('') }).links, undefined);
});

test('a chapter is described as an article of its book', () => {
  const head = pageHead({ ...chapter, title: '</script>' });
  const script = head.find(({ tag }) => tag === 'script')?.content ?? '';
  assert.ok(!script.includes('</script>'));
  const [article, book, breadcrumbs] = JSON.parse(script)['@graph'];
  assert.equal(article['@type'], 'TechArticle');
  assert.equal(article.url, `${ROOT}ru/grilling.html`);
  assert.deepEqual(article.isPartOf, { '@id': book['@id'] });
  assert.equal(breadcrumbs.itemListElement[0].item, `${ROOT}ru/`);
});

test('a moved page leads to a chapter and does not hide one', () => {
  for (const locale of LOCALES) {
    for (const [from, to] of Object.entries(MOVED_PAGES)) {
      assert.ok(existsSync(`book/${locale}/${to}.md`), `${locale}/${to}`);
      assert.ok(!existsSync(`book/${locale}/${from}.md`), `${locale}/${from}`);
    }
  }
});
