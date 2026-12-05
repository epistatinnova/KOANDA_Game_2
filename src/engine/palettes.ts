import type { ColorPalette } from './types';

export const LEVEL_PALETTES: ColorPalette[] = [
  {
    id: 'azure',
    name: 'Bleu Saphir',
    pathPrimary: '#078FE0',
    pathSecondary: '#0755CC',
    pathGlow: 'rgba(7, 143, 224, 0.22)',
    visitedCellBg: '#EBF6FE',
    nodeRing: '#078FE0',
    accentText: '#0755CC',
  },
  {
    id: 'turquoise',
    name: 'Turquoise Océan',
    pathPrimary: '#0EA5A4',
    pathSecondary: '#0755CC',
    pathGlow: 'rgba(14, 165, 164, 0.22)',
    visitedCellBg: '#E6F9F8',
    nodeRing: '#0EA5A4',
    accentText: '#0F766E',
  },
  {
    id: 'violet',
    name: 'Violet Améthyste',
    pathPrimary: '#7C3AED',
    pathSecondary: '#5B21B6',
    pathGlow: 'rgba(124, 58, 237, 0.22)',
    visitedCellBg: '#F3EEFE',
    nodeRing: '#7C3AED',
    accentText: '#5B21B6',
  },
  {
    id: 'emerald',
    name: 'Vert Émeraude',
    pathPrimary: '#109E64',
    pathSecondary: '#0A6E45',
    pathGlow: 'rgba(16, 158, 100, 0.22)',
    visitedCellBg: '#E8F8F1',
    nodeRing: '#109E64',
    accentText: '#0A6E45',
  },
  {
    id: 'amber',
    name: 'Orange Ambre',
    pathPrimary: '#E67E22',
    pathSecondary: '#B95000',
    pathGlow: 'rgba(230, 126, 34, 0.22)',
    visitedCellBg: '#FEF4E8',
    nodeRing: '#E67E22',
    accentText: '#B95000',
  },
  {
    id: 'rose',
    name: 'Rose Magenta',
    pathPrimary: '#D63384',
    pathSecondary: '#7B1FA2',
    pathGlow: 'rgba(214, 51, 132, 0.22)',
    visitedCellBg: '#FCEBF3',
    nodeRing: '#D63384',
    accentText: '#9D174D',
  },
  {
    id: 'crimson',
    name: 'Rouge Bordeaux',
    pathPrimary: '#D9383A',
    pathSecondary: '#8B1A2B',
    pathGlow: 'rgba(217, 56, 58, 0.22)',
    visitedCellBg: '#FDECEC',
    nodeRing: '#D9383A',
    accentText: '#8B1A2B',
  },
];

export function pickLevelPalette(seedIndex?: number, excludeId?: string): ColorPalette {
  if (typeof seedIndex === 'number') {
    const idx = Math.abs(seedIndex) % LEVEL_PALETTES.length;
    const candidate = LEVEL_PALETTES[idx];
    if (!excludeId || candidate.id !== excludeId) {
      return candidate;
    }
    return LEVEL_PALETTES[(idx + 1) % LEVEL_PALETTES.length];
  }

  const pool = excludeId
    ? LEVEL_PALETTES.filter((p) => p.id !== excludeId)
    : LEVEL_PALETTES;
  return pool[Math.floor(Math.random() * pool.length)];
}
