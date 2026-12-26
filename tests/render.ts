import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';

import { bookHast, bookMdast } from '../src/book/markdown.ts';

const processor = await createSatteriMarkdownProcessor({
  syntaxHighlight: false,
  mdastPlugins: [bookMdast],
  hastPlugins: [bookHast]
});

/** Render Markdown the way the site does, as if it were the file book/<page>. */
export async function renderChapter(
  source: string,
  page: string,
  frontmatter: Record<string, unknown> = {}
) {
  const fileURL = pathToFileURL(path.resolve('book', page));
  return (await processor.render(source, { fileURL, frontmatter })).code;
}
