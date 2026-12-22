import { describe, expect, it } from 'vitest';
import { INDICATORS, indicatorRows, indicatorsFor, toggleIndicator } from '@/lib/tag-indicators';
import { DEFAULTS, DESIGN_PRESETS, applyDesignPreset, getLayout } from '@/lib/tag-layout';

describe('Per-dish dietary and allergen labels', () => {
  it('never infers labels from a dish name', () => {
    expect(indicatorsFor('Vegan Seafood Salad', {})).toEqual([]);
  });
  it('adds a label only to the selected dish', () => {
    const selections = toggleIndicator({}, 'Garden Salad', 'vegan');
    expect(indicatorsFor('Garden Salad', selections).map(item => item.label)).toEqual(['Vegan']);
    expect(indicatorsFor('Tomato Soup', selections)).toEqual([]);
  });
  it('allows multiple labels and removes only the toggled label', () => {
    let selections = toggleIndicator({}, 'Prawn Salad', 'seafood');
    selections = toggleIndicator(selections, 'Prawn Salad', 'crustaceans');
    selections = toggleIndicator(selections, 'Prawn Salad', 'milk');
    expect(indicatorsFor('Prawn Salad', selections).map(item => item.id)).toEqual(['seafood', 'milk', 'crustaceans']);
    selections = toggleIndicator(selections, 'Prawn Salad', 'milk');
    expect(selections['Prawn Salad']).toEqual(['seafood', 'crustaceans']);
  });
  it('keeps labels attached to the dish when the menu order changes', () => {
    const selections = toggleIndicator({}, 'Garden Salad', 'vegetarian');
    expect(['Soup', 'Garden Salad', 'Garden Salad'].map(name => indicatorsFor(name, selections).length)).toEqual([0, 1, 1]);
  });
  it('retains labels when applying designs and keeps nine tags per sheet', () => {
    const settings = { ...DEFAULTS, indicators: toggleIndicator({}, 'Garden Salad', 'vegan') };
    for (const preset of DESIGN_PRESETS) {
      const result = applyDesignPreset(settings, preset);
      expect(result.indicators).toEqual(settings.indicators);
      expect(getLayout(result).capacity).toBe(9);
    }
  });
  it('wraps indicator rows without dropping labels', () => {
    expect(indicatorRows([20, 25, 30, 15], 50, 3)).toEqual([[0, 1], [2, 3]]);
    expect(indicatorRows([], 50, 3)).toEqual([]);
    expect(indicatorRows([60, 20], 50, 3)).toEqual([[0], [1]]);
  });
  it('provides vegan, vegetarian, seafood and fourteen separate allergen choices', () => {
    expect(INDICATORS.filter(item => item.group === 'dietary').map(item => item.label)).toEqual(['Vegan', 'Vegetarian', 'Seafood']);
    expect(INDICATORS.filter(item => item.group === 'allergen')).toHaveLength(14);
  });
});