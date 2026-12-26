import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

import { bookSite, sitemapAlias } from './src/book/integration.ts';
import { bookHast, bookMdast } from './src/book/markdown.ts';
import { sitemapItem } from './src/book/seo.ts';
import {
  BASE,
  DEFAULT_LOCALE,
  LOCALES,
  MOVED_PAGES,
  ORIGIN,
  pagePath,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_NAME
} from './src/book/site.ts';
import { readSidebar } from './src/book/summary.ts';

export default defineConfig({
  site: ORIGIN,
  base: BASE,
  // Keep the .html URLs the book has always had.
  trailingSlash: 'ignore',
  build: { format: 'file' },
  redirects: Object.fromEntries(
    LOCALES.flatMap((locale) =>
      Object.entries(MOVED_PAGES).map(([from, to]) => [`/${locale}/${from}`, pagePath(locale, to)])
    )
  ),
  // Loaded on demand, so the dev server would only find it, and reload, on the first diagram.
  vite: { optimizeDeps: { include: ['mermaid'] } },
  markdown: {
    processor: satteri({
      mdastPlugins: [bookMdast],
      hastPlugins: [bookHast],
      // The chapters carry the punctuation of their own language.
      features: { smartPunctuation: false }
    })
  },
  integrations: [
    bookSite(),
    starlight({
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      favicon: '/assets/cover/favicon.svg',
      defaultLocale: DEFAULT_LOCALE,
      // No root locale: the site root is the language picker.
      locales: {
        ru: { label: 'Русский', lang: 'ru' },
        en: { label: 'English', lang: 'en' },
        es: { label: 'Español', lang: 'es' }
      },
      sidebar: readSidebar('book', LOCALES, DEFAULT_LOCALE),
      social: [
        { icon: 'github', label: 'GitHub', href: REPO_URL },
        {
          icon: 'youtube',
          label: 'Organized Programming (YouTube)',
          href: 'https://www.youtube.com/@mokevnin'
        }
      ],
      components: { SocialIcons: './src/components/SocialIcons.astro' },
      customCss: ['./src/styles/book.css'],
      // A `# AGENTS.md` line in a sample is part of the file, not its name.
      expressiveCode: { frames: { extractFileNameFromCode: false } },
      markdown: { processedDirs: ['./book'] },
      routeMiddleware: './src/routeData.ts'
    }),
    sitemap({
      filter: (page) => page !== ORIGIN + BASE, // The root again, without its slash.
      serialize: sitemapItem,
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: Object.fromEntries(LOCALES.map((locale) => [locale, locale]))
      }
    }),
    sitemapAlias()
  ]
});
