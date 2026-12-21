// Only known conversion problems are translated. Parser errors use the page's fallback.
export class ConversionError extends Error {
  constructor(key: string, readonly field = '') {
    super(key);
  }
}
