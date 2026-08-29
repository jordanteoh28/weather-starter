export type ThemeId = 'apple' | 'sakura' | 'terminal' | 'desert' | 'snowbound' | 'midnight' | 'solar' | 'typhoon' | 'neon' | 'linen';

export interface Theme {
  id: ThemeId;
  label: string;
  swatch: string;
}

export const THEMES: Theme[] = [
  { id: 'apple',    label: 'Apple',    swatch: '#5a7591' },
  { id: 'sakura',   label: 'Sakura',   swatch: '#7c3163' },
  { id: 'terminal', label: 'Terminal', swatch: '#022b0a' },
  { id: 'desert',    label: 'Desert',    swatch: '#7a3a28' },
  { id: 'snowbound', label: 'Snowbound', swatch: '#bfdbfe' },
  { id: 'midnight',  label: 'Midnight',  swatch: '#1a1a3a' },
  { id: 'solar',    label: 'Solar',    swatch: '#9a3412' },
  { id: 'typhoon',  label: 'Typhoon',  swatch: '#0a3a5c' },
  { id: 'neon',     label: 'Neon',     swatch: '#2d003d' },
  { id: 'linen',    label: 'Linen',    swatch: '#e7e2d8' },
];
