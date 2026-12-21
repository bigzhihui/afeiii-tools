import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import examples from '@/tool-examples.json';

export async function practicePdf(kind: 'scan' | 'translation') {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([540, 360]);
  const ink = rgb(0.1, 0.21, 0.32);
  const teal = rgb(0.04, 0.43, 0.39);

  if (kind === 'scan') {
    // The entire page is a single image, with no searchable text layer.
    const canvas = document.createElement('canvas');
    canvas.width = 1620;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas unavailable');
    }
    ctx.scale(3, 3);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 540, 360);
    ctx.fillStyle = '#096b62';
    ctx.fillRect(36, 42, 468, 4);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('FIELD NOTES    /    SAMPLE RECORD', 36, 80);
    ctx.fillStyle = '#192f48';
    ctx.font = '20px sans-serif';
    ctx.fillText('Reference number', 36, 158);
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(examples['more-pdf-tools'][0], 36, 220);
    ctx.font = '18px sans-serif';
    ctx.fillText('This page is an image. Try searching after OCR.', 36, 302);
    const image = await pdf.embedPng(canvas.toDataURL('image/png'));
    page.drawImage(image, { x: 0, y: 0, width: 540, height: 360 });
  }
  else {
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    page.drawRectangle({ x: 36, y: 314, width: 468, height: 4, color: teal });
    page.drawText('FIELD NOTES    /    WEATHER STATION', { x: 36, y: 280, size: 15, font: bold, color: teal });
    page.drawText('Morning observations', { x: 36, y: 212, size: 28, font: bold, color: ink });
    page.drawText(examples['pdf-translate'][0], { x: 36, y: 162, size: 16, color: ink });
    page.drawText('The rain stopped ten minutes later.', { x: 36, y: 134, size: 16, color: ink });
    page.drawText('Station: MAPLE 4827', { x: 36, y: 48, size: 14, font: bold, color: teal });
  }
  return pdf.save();
}
