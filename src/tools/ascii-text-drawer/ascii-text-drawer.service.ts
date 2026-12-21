import figlet from 'figlet';

export function renderArt(text: string, font: figlet.Fonts, columns: string) {
  if (!text.trim()) {
    return { output: '', notice: '' };
  }
  if (!/^\d+$/.test(columns) || Number(columns) > 10000) {
    return { output: '', notice: 'invalidWidth' };
  }
  try {
    const output = figlet.textSync(text, { font, width: Number(columns), whitespaceBreak: true });
    if (!output.trim()) {
      return { output: '', notice: 'unsupported' };
    }
    return { output, notice: /[^\x20-\x7E\r\n]/.test(text) ? 'partial' : '' };
  }
  catch {
    return { output: '', notice: 'renderError' };
  }
}
