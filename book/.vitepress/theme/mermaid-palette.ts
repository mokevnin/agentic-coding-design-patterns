// The book's Mermaid palette for vitepress-mermaid, which draws diagrams in the
// browser and redraws them when the reader toggles dark mode.
//
// The package takes one config for both modes, and spreads it on every render.
// So the keys that differ between the palettes are getters: each render reads
// the light or the dark value for the mode the page is in at that moment.

import type { MermaidConfig } from 'mermaid';
import light from '../../../mermaid.config.json' with { type: 'json' };
import overrides from '../../../mermaid.config.dark.json' with { type: 'json' };

// Sections the dark file overrides only in part; they merge key by key.
function darkConfig(base: MermaidConfig, dark: MermaidConfig): MermaidConfig {
  return {
    ...base,
    ...dark,
    themeVariables: { ...base.themeVariables, ...dark.themeVariables },
    flowchart: { ...base.flowchart, ...dark.flowchart },
    sequence: { ...base.sequence, ...dark.sequence },
    sankey: { ...base.sankey, ...dark.sankey }
  };
}

export function bookPalette(): MermaidConfig {
  const base = light as MermaidConfig;
  const dark = darkConfig(base, overrides as MermaidConfig);
  const config: MermaidConfig = {};
  for (const key of Object.keys(dark) as (keyof MermaidConfig)[]) {
    // The page font, which the package measures labels with, replaces ours.
    if (key === 'fontFamily') {
      continue;
    }
    Object.defineProperty(config, key, {
      enumerable: true,
      get: () => (document.documentElement.classList.contains('dark') ? dark[key] : base[key])
    });
  }
  return config;
}
