import { describe, expect, it } from 'vitest';
import { DEFAULTS, getLayout, parseNames, pixelSize } from '@/lib/tag-layout';
describe('Buffet tag printing', () => {
  it('keeps each nonempty pasted line as a tag, including duplicates', () => { expect(parseNames(' Soup\r\n\n Rice \nSoup')).toEqual(['Soup', 'Rice', 'Soup']); });
  it('uses recommended 90 by 65 mm dimensions', () => { expect([DEFAULTS.width, DEFAULTS.height]).toEqual([90, 65]); });
  it('fits six recommended tags with gaps on landscape A4 without overflow', () => { const l = getLayout(DEFAULTS); expect(l.capacity).toBe(6); expect(l.columns).toBe(3); expect(l.rows).toBe(2); expect(l.left + 3 * 90 + 2 * 3).toBeLessThanOrEqual(289); });
  it('paginates portrait and rejects tags too large for A4', () => { expect(getLayout({ ...DEFAULTS, landscape: false }).capacity).toBe(8); expect(getLayout({ ...DEFAULTS, width: 300 }).capacity).toBe(0); });
  it('rasterizes tags at 600 dpi', () => { expect(pixelSize(90, 600)).toBe(2126); expect(pixelSize(65, 600)).toBe(1535); });
});
