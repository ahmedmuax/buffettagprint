export const FONTS = ['Cormorant Garamond', 'Playfair Display', 'Lora', 'Libre Baskerville', 'DM Sans', 'Inter', 'Montserrat', 'Poppins', 'Merriweather', 'Roboto Slab'];
export type TagSettings = { width: number; height: number; gap: number; font: string; fontSize: number; color: string; background: string; image: string; opacity: number; fit: 'cover' | 'contain' | 'fill'; logo: string; logoSize: number; style: 'classic' | 'minimal'; landscape: boolean; guides: boolean };
export const DEFAULTS: TagSettings = { width: 90, height: 62, gap: 3, font: 'Cormorant Garamond', fontSize: 24, color: '#354B40', background: '#FFFEFA', image: '', opacity: 25, fit: 'cover', logo: '', logoSize: 22, style: 'classic', landscape: true, guides: true };
export function parseNames(text: string) { return text.split(/\r?\n/).map(s => s.trim()).filter(Boolean); }
export function getLayout(s: Pick<TagSettings, 'width' | 'height' | 'gap' | 'landscape'>) {
  const pageWidth = s.landscape ? 297 : 210, pageHeight = s.landscape ? 210 : 297;
  const columns = Math.max(0, Math.floor((pageWidth - 16 + s.gap) / (s.width + s.gap)));
  const rows = Math.max(0, Math.floor((pageHeight - 16 + s.gap) / (s.height + s.gap)));
  return { pageWidth, pageHeight, columns, rows, capacity: columns * rows, left: (pageWidth - columns * s.width - Math.max(0, columns - 1) * s.gap) / 2, top: (pageHeight - rows * s.height - Math.max(0, rows - 1) * s.gap) / 2 };
}
export function pixelSize(mm: number, dpi: number) { return Math.round(mm / 25.4 * dpi); }
