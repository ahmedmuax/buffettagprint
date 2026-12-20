import { describe, expect, it } from 'vitest';
import { DEFAULTS, DESIGN_PRESETS, applyDesignPreset, displayName, getLayout, textGeometry } from '@/lib/tag-layout';

describe('Tag design customization', () => {
  it('applies a look without changing uploads, subtitle, or paper layout', () => {
    const original = { ...DEFAULTS, image: 'blob:background', logo: 'blob:logo', subtitle: 'Welcome', width: 80, gap: 4 };
    const preset = DESIGN_PRESETS[0];
    if (!preset) throw new Error('A design preset is required');
    const result = applyDesignPreset(original, preset);
    expect(result.font).toBe('DM Sans');
    expect(result.border).toBe('none');
    expect([result.image, result.logo, result.subtitle, result.width, result.height, result.gap]).toEqual(['blob:background', 'blob:logo', 'Welcome', 80, 62, 4]);
    expect(original.font).toBe('Cormorant Garamond');
  });
  it('changes displayed case without changing the entered dish name', () => {
    expect(displayName('Garden Salad', { uppercase: true })).toBe('GARDEN SALAD');
    expect(displayName('Garden Salad', { uppercase: false })).toBe('Garden Salad');
  });
  it('aligns text within the safe inner frame', () => {
    expect(textGeometry({ ...DEFAULTS, align: 'left', borderInset: 8 })).toEqual({ x: 11, maxWidth: 68 });
    expect(textGeometry({ ...DEFAULTS, align: 'right', borderInset: 8 })).toEqual({ x: 79, maxWidth: 68 });
    expect(textGeometry({ ...DEFAULTS, align: 'center' }).x).toBe(45);
    expect(textGeometry({ ...DEFAULTS, width: 20, borderInset: 8 }).maxWidth).toBe(2);
  });
  it('keeps nine tags per landscape sheet for every ready-made design', () => {
    for (const preset of DESIGN_PRESETS) expect(getLayout(applyDesignPreset(DEFAULTS, preset)).capacity).toBe(9);
  });
});
