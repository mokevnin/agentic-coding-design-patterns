import type { MarkdownEnv, MarkdownRenderer } from 'vitepress';

const labels: Record<string, [string, string, string]> = {
  en: ['Checked against the', 'documentation', 'on'],
  es: ['Verificado con la', 'documentación', 'el'],
  ru: ['Сверено с', 'документацией', '']
};

export function toolProfile(md: MarkdownRenderer) {
  md.core.ruler.after('inline', 'tool-profile-date', (state) => {
    const { frontmatter, relativePath }: MarkdownEnv = state.env;
    if (frontmatter?.kind !== 'tool') return;

    const index = state.tokens.findIndex(
      (token) => token.type === 'heading_close' && token.tag === 'h1'
    );
    if (index < 0) return;

    const locale = relativePath.split('/')[0];
    const [lead, source, connector] = labels[locale];
    const { checked_on, checked_against } = frontmatter;
    if (
      !(checked_on instanceof Date || typeof checked_on === 'string') ||
      typeof checked_against !== 'string'
    ) {
      throw new Error(`${relativePath}: tool profiles require checked_on and checked_against`);
    }
    const date = new Date(checked_on);
    const iso = date.toISOString().slice(0, 10);
    const display = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
      date
    );
    const url = md.utils.escapeHtml(checked_against);
    const note = new state.Token('html_block', '', 0);
    note.content = `<p><em>${lead} <a href="${url}">${source}</a> ${connector ? connector + ' ' : ''}<time datetime="${iso}">${display}</time></em></p>\n`;
    state.tokens.splice(index + 1, 0, note);
  });
}
