// schema.org description of a page for search engines.

import { AUTHOR_URL, AUTHORS, type Locale, LOCALES, SITE_NAME } from './site.ts';

export interface StructuredPage {
  kind: 'root' | 'edition' | 'chapter';
  url: string;
  editionUrl: string; // The home page of the page's edition.
  siteUrl: string;
  lang: Locale;
  title: string;
  description: string;
  image: string;
}

/**
 * The language picker is the WebSite, a locale's home page is the Book, and a
 * chapter is a TechArticle within it.
 */
export function structuredData(page: StructuredPage) {
  const { kind, url, editionUrl, siteUrl, lang, title, description, image } = page;
  const author = { '@type': 'Person', name: AUTHORS[lang], url: AUTHOR_URL };
  const book = {
    '@type': 'Book',
    '@id': `${editionUrl}#book`,
    name: SITE_NAME,
    url: editionUrl,
    inLanguage: lang,
    bookFormat: 'https://schema.org/EBook',
    isAccessibleForFree: true,
    author,
    image
  };
  const graphs = {
    root: () => [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}#website`,
        url: siteUrl,
        name: title,
        description,
        inLanguage: LOCALES
      }
    ],
    edition: () => [{ ...book, description }],
    chapter: () => [
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: title,
        description,
        url,
        mainEntityOfPage: url,
        inLanguage: lang,
        image,
        author,
        isPartOf: { '@id': book['@id'] }
      },
      book,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: editionUrl },
          { '@type': 'ListItem', position: 2, name: title, item: url }
        ]
      }
    ]
  };
  return { '@context': 'https://schema.org', '@graph': graphs[kind]() };
}

/** JSON for a `<script>` element: text such as `</script>` must not end it. */
export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
