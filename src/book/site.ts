// What the site and its metadata share. Change BASE and ORIGIN when the book
// moves to its own domain.
export const ORIGIN = 'https://mokevnin.github.io';
export const BASE = '/agentic-coding-design-patterns';
export const SITE_NAME = 'Agentic Design Patterns';
export const SITE_DESCRIPTION =
  'Design patterns for coding with AI agents, in the spirit of the Gang of Four';
export const REPO_URL = 'https://github.com/mokevnin/agentic-coding-design-patterns';

export const LOCALES = ['ru', 'en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** Public path of a page inside a locale: `README` is the locale's home page. */
export function pagePath(locale: string, page: string) {
  return page === 'README' ? `${BASE}/${locale}/` : `${BASE}/${locale}/${page}.html`;
}
