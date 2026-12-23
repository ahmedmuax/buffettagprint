import { describe, expect, it } from 'vitest';
import { DEFAULTS, getLayout } from '@/lib/tag-layout';
import { applySavedDesign, createSavedDesign, parseSavedDesign } from '@/lib/saved-tag-designs';

describe('Reusable tag designs', () => {
  it('round-trips preferred styling, layout, and embedded uploads', () => {
    const settings = { ...DEFAULTS, font: 'Inter', bold: true, border: 'rounded' as const, subtitle: 'Welcome', image: 'data:image/png;base64,YQ==', logo: 'data:image/jpeg;base64,Yg==' };
    const saved = parseSavedDesign(JSON.stringify(createSavedDesign(' My favorite ', settings)));
    expect(saved.name).toBe('My favorite');
    expect(applySavedDesign(DEFAULTS, saved)).toEqual(settings);
    expect(getLayout(applySavedDesign(DEFAULTS, saved)).capacity).toBe(9);
  });
  it('never saves or replaces dish-specific allergen declarations', () => {
    const saved = createSavedDesign('Style only', { ...DEFAULTS, indicators: { Soup: ['milk'] } });
    expect(JSON.stringify(saved)).not.toContain('Soup');
    const current = { ...DEFAULTS, indicators: { Salad: ['vegan' as const] } };
    expect(applySavedDesign(current, saved).indicators).toEqual({ Salad: ['vegan'] });
  });
  it('rejects invalid, unsupported, and unsafe design input', () => {
    const saved = createSavedDesign('Valid', DEFAULTS);
    for (const input of ['not json', JSON.stringify({ ...saved, version: 2 }), JSON.stringify({ ...saved, settings: { ...saved.settings, width: -1 } }), JSON.stringify({ ...saved, settings: { ...saved.settings, image: 'https://example.com/track.png' } }), JSON.stringify({ ...saved, name: '' })]) {
      expect(() => parseSavedDesign(input)).toThrow();
    }
    expect(() => createSavedDesign('Unavailable image', { ...DEFAULTS, image: 'blob:expired' })).toThrow();
  });
});