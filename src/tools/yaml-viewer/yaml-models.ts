import { parseAllDocuments, visit } from 'yaml';

export function formatYaml(rawYaml: string, { sortKeys = false, indentSize = 2 } = {}) {
  if (!rawYaml.trim()) {
    return '';
  }

  // Format the documents themselves so comments, quoted strings and anchors survive.
  const docs = parseAllDocuments(rawYaml, { intAsBigInt: true });
  if (!docs.length) {
    return rawYaml;
  }
  return docs.map((doc) => {
    if (doc.errors.length) {
      throw doc.errors[0];
    }
    if (sortKeys) {
      visit(doc, {
        Map(_, map) {
          map.items.sort((a, b) => String(a.key).localeCompare(String(b.key)));
        },
      });
    }
    return doc.toString({ indent: indentSize, collectionStyle: 'block', verifyAliasOrder: true });
  }).join('');
}
