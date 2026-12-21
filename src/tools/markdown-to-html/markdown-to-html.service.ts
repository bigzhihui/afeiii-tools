import MarkdownIt from 'markdown-it';

const markdown = new MarkdownIt({ html: false });
const printable = new MarkdownIt({ html: false });

// The code view keeps image URLs. Printing a pasted document should not fetch them.
printable.renderer.rules.image = (tokens, index) => printable.utils.escapeHtml(tokens[index].content);

export function renderMarkdown(source: string) {
  return markdown.render(source);
}

export function renderForPrint(source: string) {
  return printable.render(source);
}
