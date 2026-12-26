// Builds the sidebar from each locale's SUMMARY.md, so the book's grouping
// keeps living in one Markdown file per language:
//
//   * [Title](file.md)   a chapter; README.md is the locale's home page
//   ## Heading           a sidebar group
//   ### Heading          a group nested in the current `##` group
//
// The `#` title and anything else in the file are ignored. Starlight takes one
// sidebar with translated labels, so the files must list the same chapters in
// the same order.

import { readFileSync } from 'node:fs';

export type Item = { label: string; page: string } | { label: string; items: Item[] };
type Group = Extract<Item, { items: Item[] }>;

export type SidebarItem = { label: string; translations: Record<string, string> } & (
  | { link: string }
  | { items: SidebarItem[] }
);

const LINK = /^\s*[*-]\s+\[([^\]]+)\]\(([^)]+)\.md\)\s*$/;
const HEADING = /^(#{2,3})\s+(.+?)\s*$/;

export function parseSummary(source: string, locale: string): Item[] {
  const items: Item[] = [];
  let group: Group | null = null;
  let subgroup: Group | null = null;

  for (const line of source.split('\n')) {
    const heading = HEADING.exec(line);
    if (heading) {
      const item: Group = { label: heading[2], items: [] };
      if (heading[1] === '##') {
        group = item;
        subgroup = null;
        items.push(group);
      } else {
        if (group === null) {
          throw new Error(`SUMMARY.md (${locale}): "### ${heading[2]}" comes before any "##"`);
        }
        subgroup = item;
        group.items.push(subgroup);
      }
      continue;
    }
    const link = LINK.exec(line);
    if (link) {
      (subgroup ?? group ?? { items }).items.push({ label: link[1], page: link[2] });
    }
  }
  return items;
}

const kind = (item: Item | undefined) =>
  item === undefined ? 'nothing' : 'page' in item ? `${item.page}.md` : `group "${item.label}"`;

/** One sidebar out of every locale's, labelled in the default locale. */
export function mergeSummaries(byLocale: Record<string, Item[]>, main: string): SidebarItem[] {
  const locales = Object.keys(byLocale);
  const length = Math.max(...locales.map((locale) => byLocale[locale].length));

  return Array.from({ length }, (_, index) => {
    const base = byLocale[main][index];
    const translations: Record<string, string> = {};
    const nested: Record<string, Item[]> = {};
    for (const locale of locales) {
      const item = byLocale[locale][index];
      const matches =
        base &&
        item &&
        ('page' in base ? 'page' in item && item.page === base.page : 'items' in item);
      if (!matches) {
        throw new Error(
          `SUMMARY.md differs: ${main} has ${kind(base)} where ${locale} has ${kind(item)}`
        );
      }
      translations[locale] = item.label;
      if ('items' in item) {
        nested[locale] = item.items;
      }
    }
    return 'page' in base
      ? { label: base.label, translations, link: base.page === 'README' ? '/' : `/${base.page}` }
      : { label: base.label, translations, items: mergeSummaries(nested, main) };
  });
}

export function readSidebar(root: string, locales: readonly string[], main: string) {
  const summaries = locales.map((locale) => [
    locale,
    parseSummary(readFileSync(`${root}/${locale}/SUMMARY.md`, 'utf8'), locale)
  ]);
  return mergeSummaries(Object.fromEntries(summaries), main);
}
