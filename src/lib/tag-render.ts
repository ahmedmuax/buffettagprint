import { pixelSize, type TagSettings } from './tag-layout';
async function loadImage(src: string) { const image = new Image(); image.src = src; await image.decode(); return image; }
export async function renderTag(canvas: HTMLCanvasElement, name: string, s: TagSettings, dpi = 150) {
  const fontStylesheet = document.querySelector<HTMLLinkElement>('link[href*="fonts.googleapis.com"]');
  if (fontStylesheet && !fontStylesheet.sheet) {
    await new Promise<void>(resolve => { fontStylesheet.addEventListener('load', () => resolve(), { once: true }); fontStylesheet.addEventListener('error', () => resolve(), { once: true }); setTimeout(resolve, 5000); });
  }
  await document.fonts.load(`400 24px "${s.font}"`);
  const [background, logo] = await Promise.all([s.image ? loadImage(s.image) : null, s.logo ? loadImage(s.logo) : null]);
  canvas.width = pixelSize(s.width, dpi); canvas.height = pixelSize(s.height, dpi);
  const c = canvas.getContext('2d'); if (!c) throw new Error('Canvas is not available.');
  const w = canvas.width, h = canvas.height, unit = dpi / 25.4;
  c.fillStyle = s.background; c.fillRect(0, 0, w, h);
  if (background) {
    c.save(); c.globalAlpha = s.opacity / 100;
    const scale = s.fit === 'cover' ? Math.max(w / background.width, h / background.height) : Math.min(w / background.width, h / background.height);
    const bw = s.fit === 'fill' ? w : background.width * scale, bh = s.fit === 'fill' ? h : background.height * scale;
    c.drawImage(background, (w - bw) / 2, (h - bh) / 2, bw, bh); c.restore();
  }
  if (s.style === 'classic') {
    c.strokeStyle = s.color; c.globalAlpha = .3; c.lineWidth = .18 * unit;
    c.strokeRect(3.5 * unit, 3.5 * unit, w - 7 * unit, h - 7 * unit); c.globalAlpha = 1;
    c.save(); c.translate(w / 2, h * .24); c.fillStyle = s.color; c.globalAlpha = .6;
    c.beginPath(); c.moveTo(0, -1.3 * unit); c.lineTo(1.3 * unit, 0); c.lineTo(0, 1.3 * unit); c.lineTo(-1.3 * unit, 0); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-12 * unit, 0); c.lineTo(-4 * unit, 0); c.moveTo(4 * unit, 0); c.lineTo(12 * unit, 0); c.stroke(); c.restore();
  }
  let size = s.fontSize * dpi / 72;
  const maxWidth = w - 14 * unit;
  const linesFor = (fontSize: number) => {
    c.font = `400 ${fontSize}px "${s.font}"`;
    const words = name.split(/\s+/), lines: string[] = []; let line = '';
    for (const word of words) { const next = line ? `${line} ${word}` : word; if (c.measureText(next).width > maxWidth && line) { lines.push(line); line = word; } else line = next; }
    if (line) lines.push(line); return lines;
  };
  let lines = linesFor(size);
  while (size > 4 * dpi / 72 && (lines.length * size * 1.2 > h * .4 || lines.some(line => c.measureText(line).width > maxWidth))) { size *= .94; lines = linesFor(size); }
  c.fillStyle = s.color; c.textAlign = 'center'; c.textBaseline = 'middle';
  const center = h * (logo ? .49 : .52);
  lines.forEach((line, i) => c.fillText(line, w / 2, center + (i - (lines.length - 1) / 2) * size * 1.2));
  if (logo) { const lw = Math.min(s.logoSize, s.width - 14) * unit; const scale = Math.min(lw / logo.width, h * .16 / logo.height); c.drawImage(logo, (w - logo.width * scale) / 2, h * .77, logo.width * scale, logo.height * scale); }
  return canvas;
}
export async function makePdf(names: string[], settings: TagSettings) {
  const { jsPDF } = await import('jspdf');
  const { getLayout } = await import('./tag-layout');
  const layout = getLayout(settings);
  if (!names.length || !layout.capacity) throw new Error('Add a tag name and choose a size that fits on A4.');
  const pdf = new jsPDF({ orientation: settings.landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true });
  pdf.setProperties({ title: 'Buffet tags', subject: '600 dpi buffet tags on A4' });
  for (let i = 0; i < names.length; i++) {
    if (i > 0 && i % layout.capacity === 0) pdf.addPage();
    const position = i % layout.capacity, x = layout.left + (position % layout.columns) * (settings.width + settings.gap), y = layout.top + Math.floor(position / layout.columns) * (settings.height + settings.gap);
    const canvas = await renderTag(document.createElement('canvas'), names[i] ?? '', settings, 600);
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', x, y, settings.width, settings.height, undefined, 'FAST');
    if (settings.guides) { pdf.setDrawColor(180); pdf.setLineWidth(.1); pdf.setLineDashPattern([1, 1], 0); pdf.rect(x, y, settings.width, settings.height); }
    canvas.width = 0; canvas.height = 0;
  }
  return pdf.output('blob');
}
