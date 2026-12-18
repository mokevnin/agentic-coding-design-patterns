import { enhanceAppWithMermaid } from '@mokevnin/vitepress-mermaid/client';
import '@mokevnin/vitepress-mermaid/style.css';
import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';

import './style.css';

import { bookPalette } from './mermaid-palette.ts';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    enhanceAppWithMermaid(app, bookPalette());
  }
} satisfies Theme;
