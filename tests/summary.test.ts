import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';

import { DEFAULT_LOCALE, LOCALES } from '../src/book/site.ts';
import {
  mergeSummaries,
  parseSummary,
  readSidebar,
  type SidebarItem
} from '../src/book/summary.ts';

test('SUMMARY.md becomes top-level links, groups and nested groups', () => {
  const source = [
    '# Contents',
    '',
    '* [Introduction](README.md)',
    '* [Preface](preface.md)',
    '',
    '## Spec-driven development',
    '',
    '* [Overview](spec-driven-development.md)',
    '',
    '### Tool reviews',
    '',
    '* [OpenSpec](openspec.md)',
    '',
    '## Anti-patterns',
    '',
    '* [Vibe coding](vibe-coding.md)',
    ''
  ].join('\n');

  assert.deepEqual(parseSummary(source, 'en'), [
    { label: 'Introduction', page: 'README' },
    { label: 'Preface', page: 'preface' },
    {
      label: 'Spec-driven development',
      items: [
        { label: 'Overview', page: 'spec-driven-development' },
        { label: 'Tool reviews', items: [{ label: 'OpenSpec', page: 'openspec' }] }
      ]
    },
    { label: 'Anti-patterns', items: [{ label: 'Vibe coding', page: 'vibe-coding' }] }
  ]);
});

test('a nested group before any group is an error', () => {
  assert.throws(() => parseSummary('### Orphan\n', 'en'), /before any "##"/);
});

test('locales share one sidebar with translated labels', () => {
  const en = parseSummary('* [Home](README.md)\n\n## Checks\n\n* [Gates](gates.md)', 'en');
  const ru = parseSummary('* [Начало](README.md)\n\n## Проверка\n\n* [Шлюзы](gates.md)', 'ru');
  assert.deepEqual(mergeSummaries({ en, ru }, 'en'), [
    { label: 'Home', translations: { en: 'Home', ru: 'Начало' }, link: '/' },
    {
      label: 'Checks',
      translations: { en: 'Checks', ru: 'Проверка' },
      items: [{ label: 'Gates', translations: { en: 'Gates', ru: 'Шлюзы' }, link: '/gates' }]
    }
  ]);
});

test('a chapter missing from one locale is an error', () => {
  const en = parseSummary('* [A](a.md)\n* [B](b.md)', 'en');
  const ru = parseSummary('* [А](a.md)', 'ru');
  assert.throws(() => mergeSummaries({ en, ru }, 'en'), /en has b\.md where ru has nothing/);
});

test('every chapter in the sidebar exists in each locale', () => {
  const links = readSidebar('book', LOCALES, DEFAULT_LOCALE).flatMap(function flatten(
    item: SidebarItem
  ): string[] {
    return 'link' in item ? [item.link] : item.items.flatMap(flatten);
  });

  assert.ok(links.length > 0);
  for (const locale of LOCALES) {
    for (const link of links) {
      assert.ok(existsSync(`book/${locale}/${link.slice(1) || 'README'}.md`), `${locale}: ${link}`);
    }
  }
});
