// Search and link-preview metadata for every page: a description taken from
// the chapter itself, canonical and hreflang links, Open Graph and Twitter card
// tags, and schema.org JSON-LD. They replace the ones Starlight writes.

import { isTag, type Element } from 'domhandler';
import { DomUtils, parseDocument } from 'htmlparser2';

import { jsonLd, structuredData } from './schema.ts';
import {
  BASE,
  DEFAULT_LOCALE,
  type Locale,
  ORIGIN,
  pagePath,
  SITE_DESCRIPTION,
  SITE_NAME
} from './site.ts';

const ROOT = `${ORIGIN}${BASE}/`;

const DESCRIPTION_LENGTH = 160;

// Heading ids of the section whose first paragraph becomes the description: a
// pattern's intent, then an anti-pattern's problem, in every locale.
const DESCRIPTION_SECTIONS = [
  'назначение',
  'intent',
  'propósito',
  'проблема',
  'problem',
  'problema'
];

// og:locale wants language_TERRITORY; hreflang takes the bare language.
const OG_LOCALES: Record<string, string> = { ru: 'ru_RU', en: 'en_US', es: 'es_ES' };

export interface HeadTag {
  tag: 'title' | 'base' | 'link' | 'style' | 'meta' | 'script' | 'noscript' | 'template';
  attrs?: Record<string, string | boolean | undefined>;
  content?: string;
}

/** Cut text to the description length on a word boundary. */
export function truncate(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= DESCRIPTION_LENGTH) {
    return clean;
  }
  const cut = clean.slice(0, DESCRIPTION_LENGTH - 1);
  const boundary = cut.lastIndexOf(' ');
  return `${(boundary > 0 ? cut.slice(0, boundary) : cut).replace(/[\s,;:.—–-]+$/, '')}…`;
}

// Starlight wraps a heading and its anchor link in a <div>.
function sectionId(block: Element) {
  return [block, ...block.children.filter(isTag)].find((node) => node.name === 'h2')?.attribs['id'];
}

/**
 * The description of a rendered page: the first paragraph of the first section
 * listed in `sections` that the page has (a pattern's intent, an anti-pattern's
 * problem). Other pages use their first paragraph, skipping an all-italic note
 * such as a tool chapter's "checked on" line.
 */
export function describe(html: string, sections = DESCRIPTION_SECTIONS) {
  const blocks = parseDocument(html).children.filter(isTag);

  const heading = sections
    .map((id) => blocks.findIndex((block) => sectionId(block) === id))
    .find((index) => index !== -1);
  for (const block of heading === undefined ? blocks : blocks.slice(heading + 1)) {
    if (heading !== undefined && sectionId(block) !== undefined) {
      break;
    }
    if (block.name !== 'p') {
      continue;
    }
    const text = DomUtils.textContent(block);
    const italic = block.children.filter((child) => isTag(child) && child.name === 'em');
    if (text.trim() && !(italic.length === 1 && DomUtils.textContent(italic) === text)) {
      return truncate(text);
    }
  }
  return '';
}

export interface Page {
  locale?: Locale; // None: the language picker at the site root.
  page: string; // File name without .md; README is the locale's home page.
  title: string;
  description: string;
  translations: readonly string[]; // Locales that have this page.
}

export function pageHead({ locale, page, title, description, translations }: Page): HeadTag[] {
  const url = (of: string) => ORIGIN + pagePath(of, page);
  const isHome = page === 'README';
  const own = locale ? url(locale) : ROOT;
  const language = locale ?? DEFAULT_LOCALE;
  const text = description || truncate(SITE_DESCRIPTION);
  const image = `${ROOT}assets/og/${language}.png`;
  const others = translations.filter((other) => other !== language);

  const link = (attrs: Record<string, string>): HeadTag => ({ tag: 'link', attrs });
  const meta = (key: 'name' | 'property', name: string, content: string): HeadTag => ({
    tag: 'meta',
    attrs: { [key]: name, content }
  });

  return [
    meta('name', 'description', text),
    link({ rel: 'canonical', href: own }),
    ...translations.map((other) => link({ rel: 'alternate', hreflang: other, href: url(other) })),
    ...(translations.includes(DEFAULT_LOCALE)
      ? [
          link({
            rel: 'alternate',
            hreflang: 'x-default',
            href: isHome ? ROOT : url(DEFAULT_LOCALE)
          })
        ]
      : []),
    meta('property', 'og:type', isHome ? 'website' : 'article'),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:title', title),
    meta('property', 'og:url', own),
    meta('property', 'og:locale', OG_LOCALES[language] ?? language),
    ...others.map((other) => meta('property', 'og:locale:alternate', OG_LOCALES[other] ?? other)),
    meta('property', 'og:description', text),
    meta('property', 'og:image', image),
    meta('property', 'og:image:alt', SITE_NAME),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('name', 'twitter:card', 'summary_large_image'),
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      content: jsonLd(
        structuredData({
          kind: !locale ? 'root' : isHome ? 'edition' : 'chapter',
          url: own,
          editionUrl: locale ? ORIGIN + pagePath(locale, 'README') : ROOT,
          siteUrl: ROOT,
          lang: language,
          title,
          description: text,
          image
        })
      )
    }
  ];
}

const isOurs = ({ tag, attrs = {} }: HeadTag) =>
  (tag === 'link' && (attrs.rel === 'canonical' || attrs.rel === 'alternate')) ||
  (tag === 'meta' &&
    /^(description$|og:|twitter:)/.test(String(attrs.name ?? attrs.property ?? '')));

/** Swap the metadata Starlight wrote for the book's own. */
export function replaceMetadata(head: HeadTag[], page: Page): HeadTag[] {
  const kept = head
    .filter((tag) => !isOurs(tag))
    // A home page is called like the site: "Book | Book" says nothing more.
    .map((tag) =>
      tag.tag === 'title' && page.page === 'README' ? { ...tag, content: SITE_NAME } : tag
    );
  return [...kept, ...pageHead(page)];
}

interface SitemapItem {
  url: string;
  links?: { lang: string; url: string }[] | undefined;
}

/**
 * The sitemap plugin drops .html from the URLs and lumps the language picker in
 * with the locale home pages. List the canonical URLs instead, give the picker
 * no translations, and point x-default at the default locale, or at the picker
 * for the home pages.
 */
export function sitemapItem<T extends SitemapItem>(item: T): T {
  const canonical = (url: string) => {
    const path = url.slice(ROOT.length).replace(/\/$/, '');
    if (path === '') {
      return ROOT;
    }
    return ROOT + path + (path.includes('/') ? '.html' : '/');
  };
  const url = canonical(item.url);
  if (url === ROOT || !item.links) {
    return { ...item, url, links: undefined };
  }
  const links = item.links
    .map((link) => ({ ...link, url: canonical(link.url) }))
    .filter((link) => link.url !== ROOT);
  const fallback = links.find((link) => link.lang === DEFAULT_LOCALE);
  if (fallback) {
    const isHome = fallback.url === `${ROOT}${DEFAULT_LOCALE}/`;
    links.push({ lang: 'x-default', url: isHome ? ROOT : fallback.url });
  }
  return { ...item, url, links };
}
