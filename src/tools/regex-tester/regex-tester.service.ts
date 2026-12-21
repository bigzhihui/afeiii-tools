type Bounds = [number, number] | undefined;

interface MatchIndices extends Array<Bounds> {
  groups?: Record<string, Bounds>
}

interface GroupCapture {
  name: string
  value: string
  start: number
  end: number
}

// The diagram and sample libraries only understand numbered captures.
// Leave escapes, character classes and lookbehind assertions alone.
export function numberedPattern(pattern: string) {
  return pattern.replace(/\\.|\[(?:\\.|[^\]\\])*\]|\(\?<\w+>/g, token => token.startsWith('(?<') ? '(' : token);
}

export function matchRegex(regex: string, text: string, flags: string, limit = Number.POSITIVE_INFINITY) {
  const results: { index: number; value: string; captures: GroupCapture[]; groups: GroupCapture[] }[] = [];
  if (!regex || !text) {
    return results;
  }

  // matchAll advances even for zero-width matches, including Unicode surrogate pairs.
  const global = flags.includes('g');
  const withIndices = flags.includes('d') ? flags : `${flags}d`;
  const re = new RegExp(regex, global ? withIndices : `${withIndices}g`);
  for (const match of text.matchAll(re)) {
    const indices = (match as RegExpMatchArray & { indices: MatchIndices }).indices;
    const captures: GroupCapture[] = [];
    for (let i = 1; i < match.length; i++) {
      const bounds = indices[i];
      if (bounds) {
        captures.push({ name: String(i), value: match[i], start: bounds[0], end: bounds[1] });
      }
    }
    const groups: GroupCapture[] = [];
    for (const [name, value] of Object.entries(match.groups ?? {})) {
      const bounds = indices.groups?.[name];
      if (bounds) {
        groups.push({ name, value, start: bounds[0], end: bounds[1] });
      }
    }
    results.push({ index: match.index!, value: match[0], captures, groups });
    if (!global || results.length >= limit) {
      break;
    }
  }
  return results;
}
