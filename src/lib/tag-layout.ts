import type { DishIndicators } from './tag-indicators';
export const FONTS = ['Cormorant Garamond', 'Playfair Display', 'Lora', 'Libre Baskerville', 'DM Sans', 'Inter', 'Montserrat', 'Poppins', 'Merriweather', 'Roboto Slab'];
export type TagSettings = { width: number; height: number; gap: number; font: string; fontSize: number; color: string; background: string; image: string; opacity: number; fit: 'cover' | 'contain' | 'fill'; logo: string; logoSize: number; style: 'classic' | 'minimal'; landscape: boolean; guides: boolean; bold: boolean; italic: boolean; uppercase: boolean; align: 'left' | 'center' | 'right'; textPosition: number; lineHeight: number; letterSpacing: number; border: 'none' | 'single' | 'double' | 'rounded'; borderColor: string; borderWidth: number; borderInset: number; borderOpacity: number; subtitle: string; subtitleSize: number; logoBottom: number; indicators: DishIndicators; indicatorSize: number; indicatorLabels: boolean };
export const DEFAULTS: TagSettings = { width: 90, height: 62, gap: 3, font: 'Cormorant Garamond', fontSize: 24, color: '#354B40', background: '#FFFEFA', image: '', opacity: 25, fit: 'cover', logo: '', logoSize: 22, style: 'classic', landscape: true, guides: true, bold: false, italic: false, uppercase: false, align: 'center', textPosition: 52, lineHeight: 1.2, letterSpacing: 0, border: 'single', borderColor: '#354B40', borderWidth: .18, borderInset: 3.5, borderOpacity: 30, subtitle: '', subtitleSize: 10, logoBottom: 4, indicators: {}, indicatorSize: 8, indicatorLabels: true };
export function parseNames(text: string) { return text.split(/\r?\n/).map(s => s.trim()).filter(Boolean); }
export function getLayout(s: Pick<TagSettings, 'width' | 'height' | 'gap' | 'landscape'>) {
  const pageWidth = s.landscape ? 297 : 210, pageHeight = s.landscape ? 210 : 297;
  const columns = Math.max(0, Math.floor((pageWidth - 16 + s.gap) / (s.width + s.gap)));
  const rows = Math.max(0, Math.floor((pageHeight - 16 + s.gap) / (s.height + s.gap)));
  return { pageWidth, pageHeight, columns, rows, capacity: columns * rows, left: (pageWidth - columns * s.width - Math.max(0, columns - 1) * s.gap) / 2, top: (pageHeight - rows * s.height - Math.max(0, rows - 1) * s.gap) / 2 };
}
export function pixelSize(mm: number, dpi: number) { return Math.round(mm / 25.4 * dpi); }

export const DESIGN_PRESETS: { name: string; settings: Partial<TagSettings> }[] = [
  { name: 'Modern Ivory', settings: { font: 'DM Sans', color: '#333333', background: '#FAF8F2', borderColor: '#333333', border: 'none', style: 'minimal', borderOpacity: 100 } },
  { name: 'Sage Outline', settings: { font: 'Inter', color: '#354B40', background: '#F5F8F2', borderColor: '#738B76', border: 'single', style: 'minimal', borderOpacity: 60 } },
  { name: 'Warm Sand', settings: { font: 'Montserrat', color: '#514128', background: '#FFF9EC', borderColor: '#A78343', border: 'double', style: 'minimal', borderOpacity: 60 } },
  { name: 'Soft Rose', settings: { font: 'Poppins', color: '#67454D', background: '#FFF3F4', borderColor: '#AC7F89', border: 'rounded', style: 'minimal', borderOpacity: 60 } },
];
export function applyDesignPreset(s: TagSettings, preset: typeof DESIGN_PRESETS[number]): TagSettings {
  return { ...s, ...preset.settings, bold: false, italic: false, uppercase: false, align: 'center', textPosition: 52, lineHeight: 1.2, letterSpacing: 0, borderWidth: .18, borderInset: 3.5 };
}
export function displayName(name: string, s: Pick<TagSettings, 'uppercase'>) { return s.uppercase ? name.toUpperCase() : name; }
export function textGeometry(s: TagSettings) {
  const inset = Math.min(Math.max(7, s.border === 'none' ? 7 : s.borderInset + 3), s.width / 2 - 1);
  return { maxWidth: Math.max(2, s.width - inset * 2), x: s.align === 'left' ? inset : s.align === 'right' ? s.width - inset : s.width / 2 };
}
