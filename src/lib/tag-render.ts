import { indicatorsFor, indicatorRows } from './tag-indicators';
import { displayName, textGeometry, pixelSize, type TagSettings } from './tag-layout';
async function loadImage(src: string) { const image = new Image(); image.src = src; await image.decode(); return image; }
export async function renderTag(canvas: HTMLCanvasElement, name: string, s: TagSettings, dpi = 150) {
  const fontStylesheet = document.querySelector<HTMLLinkElement>('link[href*="fonts.googleapis.com"]');
  if (fontStylesheet && !fontStylesheet.sheet) {
    await new Promise<void>(resolve => { fontStylesheet.addEventListener('load', () => resolve(), { once: true }); fontStylesheet.addEventListener('error', () => resolve(), { once: true }); setTimeout(resolve, 5000); });
  }
  await Promise.all([document.fonts.load(`${s.italic ? 'italic' : 'normal'} ${s.bold ? 700 : 400} 24px "${s.font}"`), document.fonts.load(`400 24px "${s.font}"`)]);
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
  if (s.border !== 'none') {
    c.save(); c.strokeStyle = s.borderColor; c.globalAlpha = s.borderOpacity / 100; c.lineWidth = s.borderWidth * unit;
    const inset = Math.min(s.borderInset * unit, w / 2 - unit, h / 2 - unit);
    const frame = (offset: number) => { c.beginPath(); c.roundRect(inset + offset, inset + offset, w - 2 * (inset + offset), h - 2 * (inset + offset), s.border === 'rounded' ? 3 * unit : 0); c.stroke(); };
    frame(0);
    if (s.border === 'double' && w - 2 * inset > 3 * unit && h - 2 * inset > 3 * unit) frame(1.2 * unit);
    c.restore();
  }
  if (s.style === 'classic') {
    c.strokeStyle = s.color; c.lineWidth = .18 * unit;
    c.save(); c.translate(w / 2, h * .24); c.fillStyle = s.color; c.globalAlpha = .6;
    c.beginPath(); c.moveTo(0, -1.3 * unit); c.lineTo(1.3 * unit, 0); c.lineTo(0, 1.3 * unit); c.lineTo(-1.3 * unit, 0); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-12 * unit, 0); c.lineTo(-4 * unit, 0); c.moveTo(4 * unit, 0); c.lineTo(12 * unit, 0); c.stroke(); c.restore();
  }
  const indicators = indicatorsFor(name, s.indicators);
  const geometry = textGeometry(s);
  const maxWidth = geometry.maxWidth * unit;
  const badgeFont = s.indicatorSize * dpi / 72;
  const iconSize = badgeFont * 1.4, badgeGap = badgeFont * .8, rowHeight = badgeFont * 2.1;
  c.font = `400 ${badgeFont}px "${s.font}"`; c.letterSpacing = '0px';
  const badgeTexts = indicators.map(item => `${item.group === 'allergen' ? 'Contains ' : ''}${item.label}`);
  const badgeWidths = badgeTexts.map(label => iconSize + (s.indicatorLabels ? badgeFont * .35 + c.measureText(label).width : 0));
  const badgeRows = indicatorRows(badgeWidths, maxWidth, badgeGap);
  const badgeScale = Math.min(1, h * .28 / Math.max(1, badgeRows.length * rowHeight), maxWidth / Math.max(1, ...badgeWidths));
  const badgeHeight = badgeRows.length * rowHeight * badgeScale;
  let size = s.fontSize * dpi / 72;
  c.letterSpacing = `${s.letterSpacing * dpi / 72}px`;
  const linesFor = (fontSize: number) => {
    c.font = `${s.italic ? 'italic' : 'normal'} ${s.bold ? 700 : 400} ${fontSize}px "${s.font}"`;
    const words = displayName(name, s).split(/\s+/), lines: string[] = []; let line = '';
    for (const word of words) { const next = line ? `${line} ${word}` : word; if (c.measureText(next).width > maxWidth && line) { lines.push(line); line = word; } else line = next; }
    if (line) lines.push(line); return lines;
  };
  let lines = linesFor(size);
  while (size > 4 * dpi / 72 && (lines.length * size * s.lineHeight > h * (indicators.length ? .22 : s.subtitle ? .28 : .4) || lines.some(line => c.measureText(line).width > maxWidth))) { size *= .94; lines = linesFor(size); }
  c.fillStyle = s.color; c.textAlign = s.align; c.textBaseline = 'middle';
  const blockHeight = Math.max(1, lines.length) * size * s.lineHeight;
  const bottomLimit = h * (logo ? .68 : .85) - (s.subtitle ? s.subtitleSize * dpi / 72 * 1.8 : 0) - (badgeHeight ? badgeHeight + badgeFont : 0);
  const center = Math.max(h * .32, Math.min(h * s.textPosition / 100, bottomLimit - blockHeight / 2));
  lines.forEach((line, i) => c.fillText(line, geometry.x * unit, center + (i - (lines.length - 1) / 2) * size * s.lineHeight));
  if (s.subtitle.trim()) {
    c.letterSpacing = '0px'; c.font = `400 ${s.subtitleSize * dpi / 72}px "${s.font}"`;
    c.fillText(s.subtitle.trim(), geometry.x * unit, center + blockHeight / 2 + s.subtitleSize * dpi / 72 * .8, maxWidth);
  }
  if (indicators.length) {
    const badgeTop = center + blockHeight / 2 + (s.subtitle.trim() ? s.subtitleSize * dpi / 72 * 1.8 : 0) + badgeFont * .5;
    c.save(); c.letterSpacing = '0px'; c.font = `400 ${badgeFont}px "${s.font}"`; c.textAlign = 'left';
    badgeRows.forEach((row, rowIndex) => {
      const rowWidth = row.reduce((sum, index) => sum + (badgeWidths[index] ?? 0), 0) + Math.max(0, row.length - 1) * badgeGap;
      const left = s.align === 'left' ? geometry.x * unit : s.align === 'right' ? geometry.x * unit - rowWidth * badgeScale : (w - rowWidth * badgeScale) / 2;
      c.save(); c.translate(left, badgeTop + rowIndex * rowHeight * badgeScale); c.scale(badgeScale, badgeScale);
      let x = 0;
      row.forEach(index => {
        const item = indicators[index]; if (!item) return;
        c.save(); c.translate(x, 0); c.scale(iconSize / 24, iconSize / 24); c.strokeStyle = s.color; c.lineWidth = 1.6; c.lineCap = 'round'; c.lineJoin = 'round';
        item.paths.forEach(path => c.stroke(new Path2D(path))); c.restore();
        if (s.indicatorLabels) c.fillText(badgeTexts[index] ?? '', x + iconSize + badgeFont * .35, iconSize / 2);
        x += (badgeWidths[index] ?? 0) + badgeGap;
      });
      c.restore();
    });
    c.restore();
  }
  if (logo) { const lw = Math.min(s.logoSize, s.width - 14) * unit; const scale = Math.min(lw / logo.width, h * .16 / logo.height); const lh = logo.height * scale; c.drawImage(logo, (w - logo.width * scale) / 2, Math.max(h * .72, h - s.logoBottom * unit - lh), logo.width * scale, lh); }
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
