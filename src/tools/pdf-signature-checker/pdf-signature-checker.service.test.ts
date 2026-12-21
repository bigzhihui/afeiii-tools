import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { checkSignatures } from './pdf-signature-checker.service';

describe('PDF signature inspection', () => {
  it('distinguishes a file read error from a valid unsigned document', async () => {
    expect((await checkSignatures(new ArrayBuffer(0))).status).toBe('invalid');
    const pdf = await PDFDocument.create();
    pdf.addPage();
    expect((await checkSignatures((await pdf.save()).buffer)).status).toBe('noSignatures');
  });

  it('does not report unsupported signature data as an unsigned file', async () => {
    const pdf = await PDFDocument.create();
    pdf.addPage();
    pdf.context.register(pdf.context.obj({ Type: 'Sig', SubFilter: 'unsupported' }));
    expect((await checkSignatures((await pdf.save()).buffer)).status).toBe('unreadable');
  });
});
