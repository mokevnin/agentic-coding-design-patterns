// Loads the chapters straight from book/<locale>/. They stay plain Markdown
// that reads well on GitHub: the page title is the chapter's `#` heading, not a
// frontmatter field.

import { readFileSync } from 'node:fs';
import { glob, type Loader } from 'astro/loaders';

import { LOCALES } from './site.ts';

export function titleOf(markdown: string) {
  const title = /^# +(.+?)\s*$/m.exec(markdown)?.[1];
  return title?.replace(/[`*]/g, '');
}

export function bookLoader(): Loader {
  const chapters = glob({
    base: './book',
    pattern: `{${LOCALES.join(',')}}/*.md`,
    // Keep the case of SUMMARY: its URL has always had it.
    generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/\/README$/, '')
  });
  return {
    name: 'book-loader',
    load: (context) =>
      chapters.load({
        ...context,
        parseData: (props) => {
          const title = props.filePath && titleOf(readFileSync(props.filePath, 'utf8'));
          if (!title) {
            throw new Error(`${props.filePath}: a chapter needs a "# Title" heading`);
          }
          return context.parseData({ ...props, data: { ...props.data, title } });
        }
      })
  };
}
