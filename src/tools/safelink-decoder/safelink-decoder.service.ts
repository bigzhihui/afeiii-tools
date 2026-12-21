export function decodeSafeLinksURL(input: string) {
  const invalid = new Error('Invalid SafeLinks URL provided');
  const raw = input.trim().replace(/&amp;/gi, '&');
  if (!/^https:\/\//i.test(raw) || /\s|\\/.test(raw)) {
    throw invalid;
  }
  const wrapper = new URL(raw);
  if (!/^(?:[a-z0-9-]+\.)?safelinks\.protection\.outlook\.com$/i.test(wrapper.hostname)
    || wrapper.username || wrapper.password || wrapper.port) {
    throw invalid;
  }

  // URLSearchParams already decodes the outer layer. Preserve escapes inside the target.
  const targets = wrapper.searchParams.getAll('url');
  const target = targets[0];
  if (targets.length !== 1 || !/^https?:\/\/[^/\\?#\s]/i.test(target) || /[\s\\]|%(?![\da-f]{2})/i.test(target)) {
    throw invalid;
  }
  const parsed = new URL(target);
  if (!parsed.hostname || parsed.username || parsed.password) {
    throw invalid;
  }
  return target;
}
