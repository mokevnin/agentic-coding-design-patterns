// Turns the book's GitHub-flavoured Markdown into site pages:
//
// - links between files become page URLs, and a link to a missing file fails
//   the build;
// - a ```mermaid fence becomes <mermaid-diagram>, drawn by mermaid.ts;
// - the `#` heading goes away, because Starlight prints the page title, and a
//   tool chapter gets its verification date there;
// - heading ids match the ones the book has always had.

import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { satteri } from '@astrojs/markdown-satteri';
import slugid from 'github-slugid';

import { BASE, DEFAULT_LOCALE, type Locale, LOCALES, pagePath } from './site.ts';

type Plugins = NonNullable<Parameters<typeof satteri>[0]>;
type MdastPlugin = NonNullable<Plugins['mdastPlugins']>[number];
type HastPlugin = NonNullable<Plugins['hastPlugins']>[number];

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '&#10;');

/** A page's file and language: book/<locale>/<page>.md, or the picker, book/README.md. */
function chapter(fileURL: URL | undefined) {
  const file = fileURL && fileURLToPath(fileURL);
  const match = file && /\/book\/(?:([a-z]{2})\/)?[^/]+\.md$/.exec(file);
  const locale = LOCALES.find((candidate) => candidate === match?.[1]) ?? DEFAULT_LOCALE;
  return match ? { file, locale } : undefined;
}

const BOOK_FILE = /\/book\/([^/]+)(?:\/(.*))?$/;

export function resolveLink(url: string, file: string) {
  if (/^([a-z][a-z\d+.-]*:|#|\/)/i.test(url)) {
    return url;
  }
  const [target = '', hash] = url.split('#', 2);
  const absolute = path.resolve(path.dirname(file), decodeURI(target));
  if (!existsSync(absolute)) {
    throw new Error(`${file}: broken link to ${url}`);
  }
  const suffix = hash === undefined ? '' : `#${hash}`;
  const [, folder, rest = 'README.md'] = BOOK_FILE.exec(absolute) ?? [];
  if (folder === 'assets') {
    return `${BASE}/assets/${rest}${suffix}`;
  }
  const locale = LOCALES.find((candidate) => candidate === folder);
  if (!locale || !/^[^/]+\.md$/.test(rest)) {
    throw new Error(`${file}: ${url} is neither a chapter nor a file in book/assets`);
  }
  return pagePath(locale, rest.replace(/\.md$/, '')) + suffix;
}

const noteLabels: Record<Locale, [string, string, string]> = {
  en: ['Checked against the', 'documentation', 'on'],
  es: ['Verificado con la', 'documentación', 'el'],
  ru: ['Сверено с', 'документацией', '']
};

/** The line under a tool chapter's title that says when it was checked. */
export function toolNote(frontmatter: Record<string, unknown>, locale: Locale, file: string) {
  if (frontmatter.kind !== 'tool') {
    return undefined;
  }
  const { checked_on, checked_against } = frontmatter;
  if (
    !(checked_on instanceof Date || typeof checked_on === 'string') ||
    typeof checked_against !== 'string'
  ) {
    throw new Error(`${file}: tool profiles require checked_on and checked_against`);
  }
  const [lead, source, connector] = noteLabels[locale];
  const date = new Date(checked_on);
  const display = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    date
  );
  const time = `<time datetime="${date.toISOString().slice(0, 10)}">${display}</time>`;
  return `<p><em>${lead} <a href="${escapeHtml(checked_against)}">${source}</a> ${connector ? `${connector} ` : ''}${time}</em></p>`;
}

export const bookMdast: MdastPlugin = ({ fileURL, data }) => {
  const here = chapter(fileURL);
  if (!here) {
    return undefined;
  }
  let titled = false;
  return {
    name: 'book',
    link(node, ctx) {
      const url = resolveLink(node.url, here.file);
      if (url !== node.url) {
        ctx.setProperty(node, 'url', url);
      }
    },
    code(node, ctx) {
      if (node.lang === 'mermaid') {
        ctx.replaceNode(node, {
          type: 'html',
          value: `<mermaid-diagram class="not-content" code="${escapeHtml(node.value)}"></mermaid-diagram>`
        });
      }
    },
    heading(node, ctx) {
      if (node.depth !== 1 || titled) {
        return;
      }
      titled = true;
      const note = toolNote(data.astro?.frontmatter ?? {}, here.locale, here.file);
      if (note) {
        ctx.replaceNode(node, { type: 'html', value: note });
      } else {
        ctx.removeNode(node);
      }
    }
  };
};

export const bookHast: HastPlugin = ({ fileURL }) => {
  if (!chapter(fileURL)) {
    return undefined;
  }
  const used = new Set<string>();
  return {
    name: 'book-heading-ids',
    element: {
      filter: ['h2', 'h3', 'h4', 'h5', 'h6'],
      visit(node, ctx) {
        const slug = slugid(ctx.textContent(node).trim());
        let id = slug;
        for (let n = 1; used.has(id); n++) {
          id = `${slug}-${n}`;
        }
        used.add(id);
        ctx.setProperty(node, 'id', id);
      }
    }
  };
};
