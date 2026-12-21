import { PDFDict, PDFDocument, PDFName } from 'pdf-lib';
import verifyPDF from 'pdf-signature-reader';
import type { SignatureInfo } from './pdf-signature-checker.types';

export type SignatureResult =
  | { status: 'parsed'; signatures: SignatureInfo[] }
  | { status: 'invalid' | 'encrypted' | 'noSignatures' | 'unreadable' };

export async function checkSignatures(bytes: ArrayBuffer): Promise<SignatureResult> {
  try {
    const pdf = await PDFDocument.load(new Uint8Array(bytes), { ignoreEncryption: true, updateMetadata: false });
    if (pdf.isEncrypted) {
      return { status: 'encrypted' };
    }
    if (!pdf.getPageCount()) {
      return { status: 'invalid' };
    }
    // A blank signature field is not a signed document. Inspect dictionaries
    // rather than guessing from text in the visible pages.
    const found = pdf.context.enumerateIndirectObjects().some(([, entry]) =>
      entry instanceof PDFDict && (entry.has(PDFName.of('ByteRange'))
        || entry.get(PDFName.of('Type')) === PDFName.of('Sig')
        || (entry.get(PDFName.of('FT')) === PDFName.of('Sig') && entry.has(PDFName.of('V')))));
    if (!found) {
      return { status: 'noSignatures' };
    }
  }
  catch {
    return { status: 'invalid' };
  }

  try {
    // The reader can return an error object without a signatures array.
    const { signatures }: { signatures?: SignatureInfo[] } = verifyPDF(bytes);
    if (Array.isArray(signatures) && signatures.length && signatures.every(s => s.meta?.certs?.length)) {
      return { status: 'parsed', signatures };
    }
  }
  catch {
    // An unsupported signature format also throws before the reader starts.
  }
  return { status: 'unreadable' };
}
