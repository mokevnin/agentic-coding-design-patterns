// Search and link-preview metadata for every page: a description taken from
// the chapter itself, canonical and hreflang links, and Open Graph and Twitter
// card tags. The sitemap is VitePress's own; `sitemapItems` only adds the
// x-default alternate and keeps the language picker out of the locale groups.
//
// The description lives in the page's frontmatter, filled while the Markdown
// renders, because the VitePress client rewrites <meta name="description"> to
// the frontmatter description (or the site's) as soon as the page hydrates.

import fs from 'node:fs';
import path from 'node:path';

import { isTag } from 'domhandler';
import { DomUtils, parseDocument } from 'htmlparser2';
import {
  createMarkdownRenderer,
  type HeadConfig,
  type MarkdownEnv,
  type MarkdownRenderer,
  type PageData,
  type SiteConfig,
  type TransformPageContext,
  type UserConfig
} from 'vitepress';

const DESCRIPTION_LENGTH = 160;

// og:locale wants language_TERRITORY; hreflang takes the bare language.
const OG_LOCALES: Record<string, string> = { ru: 'ru_RU', en: 'en_US', es: 'es_ES' };

interface SeoOptions {
  baseUrl: string; // Public URL of the site root, ending in "/".
  siteName: string;
  siteDescription: string;
  locales: string[];
  defaultLocale: string; // The x-default and the picker's language.
  image: string; // Preview card path under baseUrl with a "{locale}" placeholder.
  imageWidth: number;
  imageHeight: number;
  descriptionSections: string[]; // Heading ids, most preferred first.
}

interface HeadContext {
  page: string;
  siteConfig: { pages: string[]; rewrites: Pick<SiteConfig['rewrites'], 'map'> };
  pageData: Pick<PageData, 'title' | 'description'>;
}

type SitemapConfig = NonNullable<UserConfig['sitemap']>;
type SitemapItems = Parameters<NonNullable<SitemapConfig['transformItems']>>[0];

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

/**
 * The description of a rendered page: the first paragraph of the first section
 * listed in `sections` that the page has (a pattern's intent, an anti-pattern's
 * problem). Other pages use their first paragraph, skipping an all-italic note
 * such as a tool chapter's "checked on" line.
 */
export function describe(html: string, sections: string[]) {
  const blocks = parseDocument(html).children.filter(isTag);

  const heading = sections
    .map((id) => blocks.findIndex((block) => block.name === 'h2' && block.attribs.id === id))
    .find((index) => index !== -1);
  for (const block of heading === undefined ? blocks : blocks.slice(heading + 1)) {
    if (heading !== undefined && block.name === 'h2') {
      break;
    }
    if (block.name !== 'p') {
      continue;
    }
    const text = DomUtils.textContent(block);
    const italic = block.children.filter((child) => isTag(child) && child.name === 'em');
    if (text.trim() && !(italic.length === 1 && DomUtils.textContent(italic[0]) === text)) {
      return truncate(text);
    }
  }
  return '';
}

/**
 * Public path of a page source, relative to the site root.
 */
function pathFor(page: string) {
  return page.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html');
}

export function createSeo(options: SeoOptions) {
  const { baseUrl, locales, defaultLocale } = options;

  let alternatesBySlug: Map<string, string[]> | null = null;

  /**
   * Slug (path inside a locale) -> locales that have it.
   */
  const alternatesFor = (siteConfig: HeadContext['siteConfig']) => {
    if (alternatesBySlug === null) {
      alternatesBySlug = new Map();
      for (const source of siteConfig.pages) {
        const page = siteConfig.rewrites.map[source] || source;
        const [locale, ...rest] = page.split('/');
        if (locales.includes(locale)) {
          const slug = rest.join('/');
          alternatesBySlug.set(slug, [...(alternatesBySlug.get(slug) || []), locale]);
        }
      }
    }
    return alternatesBySlug;
  };

  const meta = (tags: Record<string, string>, key: 'name' | 'property'): HeadConfig[] =>
    Object.entries(tags).map(([name, content]) => ['meta', { [key]: name, content }]);

  return {
    /**
     * markdown-it plugin: describe each page from its rendered content, unless
     * its frontmatter already has a description.
     */
    markdown(md: MarkdownRenderer) {
      const render = md.renderer.render.bind(md.renderer);
      md.renderer.render = (tokens, markdownOptions, env: MarkdownEnv) => {
        const html = render(tokens, markdownOptions, env);
        env.frontmatter ??= {};
        if (!env.frontmatter.description) {
          const description = describe(html, options.descriptionSections);
          if (description) {
            env.frontmatter.description = description;
          }
        }
        return html;
      };
    },

    /**
     * A locale page with no prose of its own (the table of contents) takes the
     * description of the locale's home page.
     */
    async transformPageData(pageData: PageData, { siteConfig }: TransformPageContext) {
      const [locale] = pageData.relativePath.split('/');
      const home = `${locale}/index.md`;
      if (pageData.description || !locales.includes(locale) || pageData.relativePath === home) {
        return;
      }
      const source = siteConfig.rewrites.inv[home] || home;
      const file = path.join(siteConfig.srcDir, source);
      const md = await createMarkdownRenderer(
        siteConfig.srcDir,
        siteConfig.markdown,
        siteConfig.site.base,
        siteConfig.logger
      );
      const env: MarkdownEnv = {
        path: file,
        relativePath: home,
        cleanUrls: siteConfig.cleanUrls ?? false
      };
      await md.renderAsync(fs.readFileSync(file, 'utf8'), env);
      const description = env.frontmatter?.description;
      return typeof description === 'string' && description ? { description } : undefined;
    },

    transformHead({ page, siteConfig, pageData }: HeadContext): HeadConfig[] {
      if (page === '404.md') {
        return [];
      }
      const [first, ...rest] = page.split('/');
      const isPicker = !locales.includes(first);
      const locale = isPicker ? defaultLocale : first;
      const slug = isPicker ? 'index.md' : rest.join('/');
      const isHome = slug === 'index.md';
      const alternates = alternatesFor(siteConfig).get(slug) || [];
      const url = baseUrl + pathFor(page);
      const title = isPicker ? options.siteName : pageData.title;
      const description = pageData.description || truncate(options.siteDescription);
      const image = baseUrl + options.image.replace('{locale}', locale);

      const links: HeadConfig[] = [['link', { rel: 'canonical', href: url }]];
      for (const alternate of alternates) {
        links.push([
          'link',
          { rel: 'alternate', hreflang: alternate, href: baseUrl + pathFor(`${alternate}/${slug}`) }
        ]);
      }
      if (alternates.includes(defaultLocale)) {
        const href = isHome ? baseUrl : baseUrl + pathFor(`${defaultLocale}/${slug}`);
        links.push(['link', { rel: 'alternate', hreflang: 'x-default', href }]);
      }

      const og = {
        'og:type': isHome ? 'website' : 'article',
        'og:site_name': options.siteName,
        'og:title': title,
        'og:url': url,
        'og:locale': OG_LOCALES[locale] || locale,
        'og:description': description,
        'og:image': image,
        'og:image:alt': options.siteName,
        'og:image:width': String(options.imageWidth),
        'og:image:height': String(options.imageHeight)
      };

      return [
        // Replaces the tag VitePress emits, which falls back to the site description.
        ['meta', { name: 'description', content: description }],
        ...links,
        ...meta(og, 'property'),
        // VitePress keeps one meta per key (its id, else its first attribute
        // besides content), so repeated og:locale:alternate tags each need an id.
        ...alternates
          .filter((alternate) => alternate !== locale)
          .map((alternate): HeadConfig => [
            'meta',
            {
              id: `og-locale-alternate-${alternate}`,
              property: 'og:locale:alternate',
              content: OG_LOCALES[alternate] || alternate
            }
          ]),
        ...meta({ 'twitter:card': 'summary_large_image' }, 'name')
      ];
    },

    /**
     * VitePress groups pages by their path inside a locale, which lumps the
     * language picker (index.md) in with the locale home pages. Give the picker
     * no alternates, and point every group's x-default at the default locale,
     * or at the picker for the home pages.
     */
    sitemapItems(items: SitemapItems) {
      return items.map((item) => {
        if (item.url === '' || !item.links) {
          return { ...item, links: undefined };
        }
        const links = item.links.filter((link) => link.url !== '');
        const fallback = links.find((link) => link.lang === defaultLocale);
        if (fallback) {
          const isHome = fallback.url === `${defaultLocale}/`;
          links.push({ lang: 'x-default', url: isHome ? '' : fallback.url });
        }
        return { ...item, links };
      });
    }
  };
}
