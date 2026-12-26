// Site plumbing that Starlight has no option for.

import { copyFile, mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

import { BASE, LOCALES } from './site.ts';

/**
 * With .html URLs Astro writes a locale's home page to ru.html, but the book
 * has always had it at ru/. Move the pages and the links to them. This runs
 * before Starlight indexes the site for search, so list it first.
 */
export function bookSite(): AstroIntegration {
  return {
    name: 'book-site',
    hooks: {
      'astro:config:setup': ({ injectScript }) => {
        injectScript('page', `import '/src/book/mermaid.ts';`);
      },
      'astro:build:done': async ({ dir }) => {
        const dist = fileURLToPath(dir);
        for (const locale of LOCALES) {
          await mkdir(`${dist}/${locale}`, { recursive: true });
          await rename(`${dist}/${locale}.html`, `${dist}/${locale}/index.html`);
        }
        const homes = new RegExp(`(["'(]${BASE}/(?:${LOCALES.join('|')}))\\.html(?=["'#)])`, 'g');
        const files = await readdir(dist, { recursive: true });
        await Promise.all(
          files
            .filter((file) => file.endsWith('.html'))
            .map(async (file) => {
              const html = await readFile(`${dist}/${file}`, 'utf8');
              await writeFile(`${dist}/${file}`, html.replace(homes, '$1/'));
            })
        );
      }
    }
  };
}

/** Search consoles know the sitemap by its old address. List this after the sitemap plugin. */
export function sitemapAlias(): AstroIntegration {
  return {
    name: 'sitemap-alias',
    hooks: {
      'astro:build:done': ({ dir }) =>
        copyFile(new URL('sitemap-index.xml', dir), new URL('sitemap.xml', dir))
    }
  };
}
