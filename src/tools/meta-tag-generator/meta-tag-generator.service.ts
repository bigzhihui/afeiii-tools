// Preserve extension namespaces (article:, music:, …) and escape plain text once.
export function buildMeta(fields: Record<string, string>) {
  const tags: string[] = [];
  function add(attribute: string, key: string, content: string) {
    const safe = content.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    tags.push(`<meta ${attribute}="${key}" content="${safe}" />`);
  }

  for (const [key, value] of Object.entries(fields)) {
    for (const line of value.split(/\r?\n/)) {
      const text = line.trim();
      if (!text) {
        continue;
      }
      if (key.startsWith('twitter:')) {
        add('name', key, text);
        continue;
      }
      const property = !key.includes(':') || key.startsWith('image:') ? `og:${key}` : key;
      add('property', property, text);
      if (['title', 'description', 'image', 'image:alt'].includes(key)) {
        add('name', `twitter:${key}`, text);
      }
    }
  }
  return tags.join('\n');
}
