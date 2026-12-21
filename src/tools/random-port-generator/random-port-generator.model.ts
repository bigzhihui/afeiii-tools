export function generatePort(min = 1024, max = 65535) {
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1024 || max > 65535 || min > max) {
    return null;
  }
  return min + Math.floor(Math.random() * (max - min + 1));
}
