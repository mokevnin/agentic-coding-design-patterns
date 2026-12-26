// <mermaid-diagram code="…"> draws its diagram in the reader's browser and
// redraws it when the theme changes. Mermaid loads only on pages that have a
// diagram.
//
// The palette is mermaid.light.json; mermaid.dark.json holds only the keys that
// differ. What the config cannot express is CSS in styles/book.css.

import type { MermaidConfig } from 'mermaid';

import darkOverrides from './mermaid.dark.json' with { type: 'json' };
import light from './mermaid.light.json' with { type: 'json' };

type Config = Record<string, unknown>;

const isObject = (value: unknown): value is Config =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function merge(base: Config, over: Config): Config {
  const result = { ...base };
  for (const [key, value] of Object.entries(over)) {
    const old = result[key];
    result[key] = isObject(old) && isObject(value) ? merge(old, value) : value;
  }
  return result;
}

const dark = merge(light, darkOverrides);
const theme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

let count = 0;

class MermaidDiagram extends HTMLElement {
  #drawn = '';
  #observer = new MutationObserver(() => this.#draw());

  connectedCallback() {
    this.#observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    void this.#draw();
  }

  disconnectedCallback() {
    this.#observer.disconnect();
  }

  async #draw() {
    const mode = theme();
    if (this.#drawn === mode) {
      return;
    }
    this.#drawn = mode;
    const code = this.getAttribute('code') ?? '';
    const [{ default: mermaid }] = await Promise.all([import('mermaid'), document.fonts.ready]);
    if (theme() !== mode) {
      return; // Toggled while loading: the later call draws.
    }
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      ...((mode === 'dark' ? dark : light) as MermaidConfig),
      // Mermaid measures labels with this font; a mismatch clips text.
      fontFamily: getComputedStyle(document.body).fontFamily
    });
    try {
      this.innerHTML = (await mermaid.render(`mermaid-${++count}`, code)).svg;
      this.removeAttribute('data-mermaid-error');
    } catch (error) {
      console.error('Failed to render a diagram', error);
      this.setAttribute('data-mermaid-error', String(error));
      this.textContent = code;
    }
  }
}

customElements.define('mermaid-diagram', MermaidDiagram);
