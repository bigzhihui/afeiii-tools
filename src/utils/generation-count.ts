export function generationCount(value: string, max: number) {
  const count = Number(value);
  return /^[1-9]\d*$/.test(value) && count <= max ? count : 0;
}
