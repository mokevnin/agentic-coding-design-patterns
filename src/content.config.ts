import { docsSchema } from '@astrojs/starlight/schema';
import { defineCollection } from 'astro:content';

import { bookLoader } from './book/loader.ts';

export const collections = {
  docs: defineCollection({ loader: bookLoader(), schema: docsSchema() })
};
