import { PDFDocument, degrees, rgb } from 'pdf-lib';

async function numberedPdf(name: string, count: number, sideways = false) {
  const pdf = await PDFDocument.create();
  for (let n = 1; n <= count; n++) {
    const page = pdf.addPage([288, 360]);
    const ink = rgb(0.12, 0.24, 0.38);
    page.drawRectangle({ x: 0, y: 304, width: 288, height: 56, color: ink });
    page.drawText(name, { x: 24, y: 325, size: 17, color: rgb(1, 1, 1) });
    page.drawText(String(n), { x: 104, y: 110, size: 140, color: ink });
    if (sideways && n % 2 === 0) {
      page.setRotation(degrees(270));
    }
  }
  return new File([await pdf.save()], name, { type: 'application/pdf' });
}

async function sampleImage(name: string, width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = width > height ? '#096b62' : '#244a78';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${width} x ${height}`, width / 2, height / 2);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve));
  if (!blob) {
    throw new Error('PNG unavailable');
  }
  return new File([blob], name, { type: 'image/png' });
}

export async function exampleFiles(kind: 'merge' | 'pages' | 'rotate' | 'images' | 'unsigned') {
  switch (kind) {
    case 'images': return Promise.all([sampleImage('portrait.png', 480, 640), sampleImage('landscape.png', 640, 480)]);
    case 'merge': return Promise.all([numberedPdf('A.pdf', 1), numberedPdf('B.pdf', 2)]);
    case 'unsigned': return [await numberedPdf('unsigned.pdf', 1)];
    default: return [await numberedPdf('pages.pdf', 4, kind === 'rotate')];
  }
}
