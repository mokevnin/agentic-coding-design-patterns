// Builds a locale's sidebar from its SUMMARY.md, so the book's grouping keeps
// living in one Markdown file per language:
//
//   * [Title](file.md)   a chapter; README.md is the locale's home page
//   ## Heading           a sidebar group
//   ### Heading          a group nested in the current `##` group
//
// The `#` title and anything else in the file are ignored.

import fs from 'node:fs';
import type { DefaultTheme } from 'vitepress';

type SidebarItem = DefaultTheme.SidebarItem;
type Group = { text: string; items: SidebarItem[] };

const LINK = /^\s*[*-]\s+\[([^\]]+)\]\(([^)]+)\)\s*$/;
const HEADING = /^(#{2,3})\s+(.+?)\s*$/;

function linkFor(locale: string, file: string) {
  const page = file.replace(/(^|\/)README\.md$/, '$1').replace(/\.md$/, '');
  return `/${locale}/${page}`;
}

export function parseSummary(source: string, locale: string): SidebarItem[] {
  const sidebar: SidebarItem[] = [];
  let group: Group | null = null;
  let subgroup: Group | null = null;

  for (const line of source.split('\n')) {
    const heading = HEADING.exec(line);
    if (heading) {
      const item: Group = { text: heading[2], items: [] };
      if (heading[1] === '##') {
        group = item;
        subgroup = null;
        sidebar.push(group);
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
      const item = { text: link[1], link: linkFor(locale, link[2]) };
      const parent = subgroup ?? group;
      if (parent) {
        parent.items.push(item);
      } else {
        sidebar.push(item);
      }
    }
  }
  return sidebar;
}

export function readSummary(file: string, locale: string) {
  return parseSummary(fs.readFileSync(file, 'utf8'), locale);
}
