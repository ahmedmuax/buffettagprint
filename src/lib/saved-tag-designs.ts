import { z } from 'zod';
import { FONTS, type TagSettings } from './tag-layout';

const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const image = z.string().max(22 * 1024 * 1024).refine(value => value === '' || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(value), 'Use an embedded PNG, JPG or WebP image.');
export const savedDesignSchema = z.object({
  format: z.literal('buffet-tag-design'),
  version: z.literal(1),
  name: z.string().trim().min(1).max(60),
  settings: z.object({
    width: z.number().min(20).max(280), height: z.number().min(15).max(280), gap: z.number().min(0).max(30),
    font: z.string().refine(value => FONTS.includes(value)), fontSize: z.number().min(8).max(72), color, background: color,
    image, opacity: z.number().min(0).max(100), fit: z.enum(['cover', 'contain', 'fill']), logo: image,
    logoSize: z.number().min(5).max(60), style: z.enum(['classic', 'minimal']), landscape: z.boolean(), guides: z.boolean(),
    bold: z.boolean(), italic: z.boolean(), uppercase: z.boolean(), align: z.enum(['left', 'center', 'right']),
    textPosition: z.number().min(35).max(62), lineHeight: z.number().min(1).max(2), letterSpacing: z.number().min(0).max(5),
    border: z.enum(['none', 'single', 'double', 'rounded']), borderColor: color, borderWidth: z.number().min(.1).max(2),
    borderInset: z.number().min(2).max(8), borderOpacity: z.number().min(10).max(100),
    subtitle: z.string().max(80), subtitleSize: z.number().min(6).max(18), logoBottom: z.number().min(2).max(8),
    indicatorSize: z.number().min(6).max(12), indicatorLabels: z.boolean(),
  }),
});
export type SavedTagDesign = z.infer<typeof savedDesignSchema>;

export function createSavedDesign(name: string, settings: TagSettings): SavedTagDesign {
  // The schema deliberately excludes dish names and ingredient declarations.
  return savedDesignSchema.parse({ format: 'buffet-tag-design', version: 1, name, settings });
}

export function parseSavedDesign(text: string): SavedTagDesign {
  return savedDesignSchema.parse(JSON.parse(text));
}

export function applySavedDesign(current: TagSettings, design: SavedTagDesign): TagSettings {
  return { ...current, ...design.settings, indicators: current.indicators };
}

export async function embedDesignImage(source: string): Promise<string> {
  if (!source || source.startsWith('data:')) return source;
  if (!source.startsWith('blob:')) throw new Error('Only locally uploaded images can be saved.');
  const response = await fetch(source);
  if (!response.ok) throw new Error('The uploaded image is no longer available.');
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Image could not be saved.'));
    reader.onerror = () => reject(new Error('Image could not be saved.'));
    reader.readAsDataURL(blob);
  });
}