// Return null for an unfinished or invalid field, keeping an explicit zero intact.
export function readDecimal(text: string) {
  const raw = text.trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)) {
    return null;
  }
  const number = Number(raw);
  return Number.isFinite(number) ? number : null;
}
