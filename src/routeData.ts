import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { getCollection, getEntry } from 'astro:content';

import { describe, type HeadTag, replaceMetadata } from './book/seo.ts';
import { BASE, type Locale, LOCALES, SITE_NAME } from './book/site.ts';

const chapters = await getCollection('docs');
const ids = new Set(chapters.map((chapter) => chapter.id));

export const onRequest = defineRouteMiddleware(async (context) => {
  const route = context.locals.starlightRoute;
  if (route.id === '404') {
    return;
  }
  const { locale, entry } = route;
  // Not every Starlight page comes from book/: the language picker is ours.
  const file = locale && ids.has(entry.id) ? entry.id : undefined;
  const page = file?.split('/')[1] ?? 'README';
  const own = entry.data.description || describe(entry.rendered?.html ?? '');
  // The table of contents has no prose: it takes the home page's description.
  const home = own || !file ? undefined : await getEntry('docs', `${locale}`);

  route.siteTitleHref = locale ? `${BASE}/${locale}/` : `${BASE}/`;
  route.head = replaceMetadata(route.head as HeadTag[], {
    locale: file ? (locale as Locale) : undefined,
    page,
    title: file ? entry.data.title : SITE_NAME,
    description: own || describe(home?.rendered?.html ?? ''),
    translations: file
      ? LOCALES.filter((other) => ids.has(page === 'README' ? other : `${other}/${page}`))
      : LOCALES
  }) as typeof route.head;
});
