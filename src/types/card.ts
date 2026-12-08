export type SlotTier = 'center' | 'fore' | 'mid' | 'far';

export type EditionOption =
  | 'Special Edition'
  | 'Happy Birthday'
  | 'Thank You'
  | 'Celebration';

export type CardFinishOption =
  | 'ivoire-carmin'
  | 'velours-obsidienne'
  | 'sauge-emeraude'
  | 'or-champagne';

export interface CardFinishConfig {
  id: CardFinishOption;
  label: string;
  paperBg: string;
  paperPreview: string;
  ribbonPreview: string;
  borderColor: string;
  circleHalo: string;
  textPrimary: string;
  textMuted: string;
  accentText: string;
  accentLine: string;
  starFill: string;
  starVariant: 'crimson' | 'white';
  frostParticleColors: string[];
  isDark: boolean;
}

export interface SlotConfig {
  tier: SlotTier;
  left: string;
  top: string;
  scale: number;
  rot: number;
  rx: number;
  ry: number;
  blur: number;
  opacity: number;
  depth: number;
  z: number;
}

export interface GiftCardData {
  id: number;
  serial: string;
  edition: EditionOption;
  message: string;
  signature: string;
  ribbon: 'left-bow' | 'left-clean' | 'bottom-band' | 'right-clean';
}

export interface GiftCardState extends GiftCardData {
  scatterSlotIndex: number;
  isFlipped: boolean;
  isLiked: boolean;
  finish: CardFinishOption;
}

export const EDITIONS: EditionOption[] = [
  'Special Edition',
  'Happy Birthday',
  'Thank You',
  'Celebration',
];

export const CARD_FINISHES: CardFinishConfig[] = [
  {
    id: 'ivoire-carmin',
    label: 'Ivoire & Carmin',
    paperBg: '#FFFFFF',
    paperPreview: '#FFFFFF',
    ribbonPreview: '#E21E49',
    borderColor: '#BEC9C7',
    circleHalo: '#F0EDE9',
    textPrimary: '#1C1C19',
    textMuted: '#3F4947',
    accentText: '#BA0035',
    accentLine: '#E21E49',
    starFill: '#E21E49',
    starVariant: 'crimson',
    frostParticleColors: ['#FFFFFF', '#FECACA', '#E21E49', '#FF8DA1', '#FFFFFF'],
    isDark: false,
  },
  {
    id: 'velours-obsidienne',
    label: 'Velours Obsidienne',
    paperBg: '#181816',
    paperPreview: '#1C1C19',
    ribbonPreview: '#D9AE5F',
    borderColor: '#3D3930',
    circleHalo: '#272622',
    textPrimary: '#F6F3EE',
    textMuted: '#C7C2B8',
    accentText: '#E6BD6A',
    accentLine: '#D9AE5F',
    starFill: '#E6BD6A',
    starVariant: 'crimson',
    frostParticleColors: ['#FFFFFF', '#FEF3C7', '#E6BD6A', '#F5DFA9', '#FFFFFF'],
    isDark: true,
  },
  {
    id: 'sauge-emeraude',
    label: 'Sauge & Émeraude',
    paperBg: '#FAF8F3',
    paperPreview: '#FAF8F3',
    ribbonPreview: '#0E6B61',
    borderColor: '#B8C9C4',
    circleHalo: '#E6EEEC',
    textPrimary: '#132623',
    textMuted: '#3B5450',
    accentText: '#004541',
    accentLine: '#0E6B61',
    starFill: '#0E6B61',
    starVariant: 'crimson',
    frostParticleColors: ['#FFFFFF', '#D1FAE5', '#10B981', '#6EE7B7', '#FFFFFF'],
    isDark: false,
  },
  {
    id: 'or-champagne',
    label: 'Or Champagne',
    paperBg: '#FCF8F0',
    paperPreview: '#FCF8F0',
    ribbonPreview: '#C77A47',
    borderColor: '#D6C6B4',
    circleHalo: '#EFE7DA',
    textPrimary: '#241D17',
    textMuted: '#645649',
    accentText: '#A85E32',
    accentLine: '#C77A47',
    starFill: '#C77A47',
    starVariant: 'crimson',
    frostParticleColors: ['#FFFFFF', '#FFEDD5', '#D48E5B', '#F3C79B', '#FFFFFF'],
    isDark: false,
  },
];

export const CARD_FINISH_MAP: Record<CardFinishOption, CardFinishConfig> = {
  'ivoire-carmin': CARD_FINISHES[0],
  'velours-obsidienne': CARD_FINISHES[1],
  'sauge-emeraude': CARD_FINISHES[2],
  'or-champagne': CARD_FINISHES[3],
};

export const CENTER_SLOT: SlotConfig = {
  tier: 'center',
  left: '50%',
  top: '50%',
  scale: 1,
  rot: -10,
  rx: 0,
  ry: 0,
  blur: 0,
  opacity: 1,
  depth: 0,
  z: 50,
};

// 15 disordered Golden Ratio outer slots leaving the center completely open
export const SCATTER_SLOTS: SlotConfig[] = [
  { tier: 'fore', left: '48%', top: '16%', scale: 0.382, rot: -26, rx: 14, ry: -16, blur: 0, opacity: 1, depth: 68, z: 20 },
  { tier: 'fore', left: '81%', top: '17%', scale: 0.382, rot: 43, rx: 14, ry: -22, blur: 0, opacity: 1, depth: 74, z: 20 },
  { tier: 'fore', left: '14%', top: '31%', scale: 0.382, rot: -52, rx: -18, ry: 16, blur: 0, opacity: 1, depth: 74, z: 20 },
  { tier: 'fore', left: '22%', top: '79%', scale: 0.382, rot: 29, rx: 12, ry: 20, blur: 0, opacity: 1, depth: 74, z: 20 },
  { tier: 'fore', left: '88%', top: '57%', scale: 0.382, rot: -67, rx: -16, ry: -14, blur: 0, opacity: 1, depth: 74, z: 20 },
  { tier: 'fore', left: '73%', top: '83%', scale: 0.382, rot: 58, rx: 20, ry: -12, blur: 0, opacity: 1, depth: 74, z: 20 },
  { tier: 'mid', left: '23%', top: '14%', scale: 0.236, rot: -74, rx: 22, ry: 18, blur: 1.1, opacity: 0.94, depth: 42, z: 12 },
  { tier: 'mid', left: '9%', top: '56%', scale: 0.236, rot: 63, rx: -14, ry: 24, blur: 1.0, opacity: 0.94, depth: 42, z: 12 },
  { tier: 'mid', left: '40%', top: '85%', scale: 0.236, rot: -38, rx: 16, ry: -20, blur: 1.3, opacity: 0.92, depth: 42, z: 12 },
  { tier: 'mid', left: '66%', top: '14%', scale: 0.236, rot: 49, rx: -20, ry: 12, blur: 1.4, opacity: 0.92, depth: 42, z: 12 },
  { tier: 'far', left: '75%', top: '66%', scale: 0.16, rot: -82, rx: 24, ry: -16, blur: 2.0, opacity: 0.74, depth: 18, z: 5 },
  { tier: 'far', left: '92%', top: '29%', scale: 0.16, rot: 71, rx: -18, ry: 22, blur: 2.0, opacity: 0.70, depth: 18, z: 5 },
  { tier: 'far', left: '30%', top: '25%', scale: 0.16, rot: -46, rx: 14, ry: 18, blur: 1.8, opacity: 0.72, depth: 18, z: 5 },
  { tier: 'far', left: '17%', top: '65%', scale: 0.16, rot: 84, rx: -22, ry: -14, blur: 1.8, opacity: 0.72, depth: 18, z: 5 },
  { tier: 'far', left: '57%', top: '80%', scale: 0.16, rot: -59, rx: 18, ry: 24, blur: 1.9, opacity: 0.72, depth: 18, z: 5 },
];

const TIER_PRESETS: Array<Pick<SlotConfig, 'tier' | 'scale' | 'blur' | 'opacity' | 'depth' | 'z'>> = [
  { tier: 'fore', scale: 0.382, blur: 0, opacity: 1, depth: 72, z: 20 },
  { tier: 'fore', scale: 0.382, blur: 0, opacity: 1, depth: 72, z: 20 },
  { tier: 'fore', scale: 0.382, blur: 0, opacity: 1, depth: 72, z: 20 },
  { tier: 'fore', scale: 0.382, blur: 0, opacity: 1, depth: 72, z: 20 },
  { tier: 'fore', scale: 0.382, blur: 0, opacity: 1, depth: 72, z: 20 },
  { tier: 'fore', scale: 0.382, blur: 0, opacity: 1, depth: 72, z: 20 },
  { tier: 'mid', scale: 0.236, blur: 1.1, opacity: 0.94, depth: 42, z: 12 },
  { tier: 'mid', scale: 0.236, blur: 1.1, opacity: 0.94, depth: 42, z: 12 },
  { tier: 'mid', scale: 0.236, blur: 1.2, opacity: 0.92, depth: 42, z: 12 },
  { tier: 'mid', scale: 0.236, blur: 1.2, opacity: 0.92, depth: 42, z: 12 },
  { tier: 'far', scale: 0.16, blur: 1.9, opacity: 0.72, depth: 18, z: 5 },
  { tier: 'far', scale: 0.16, blur: 1.9, opacity: 0.70, depth: 18, z: 5 },
  { tier: 'far', scale: 0.16, blur: 1.8, opacity: 0.72, depth: 18, z: 5 },
  { tier: 'far', scale: 0.16, blur: 1.8, opacity: 0.70, depth: 18, z: 5 },
  { tier: 'far', scale: 0.16, blur: 1.9, opacity: 0.72, depth: 18, z: 5 },
];

export function generateRandomScatterSlots(count: number): SlotConfig[] {
  const placed: Array<{ x: number; y: number }> = [];

  const isExcluded = (x: number, y: number) => {
    // Keep the center stage completely open
    const inCenter = x > 32 && x < 68 && y > 29 && y < 68;
    // Keep the bottom floating action bar clear
    const inBottomBar = x > 24 && x < 76 && y > 77;
    return inCenter || inBottomBar;
  };

  // Shuffle tier assignments so foreground/midground/far cards vary each scatter
  const tiers = [...TIER_PRESETS];
  for (let i = tiers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiers[i], tiers[j]] = [tiers[j], tiers[i]];
  }

  const slots: SlotConfig[] = [];

  for (let i = 0; i < count; i++) {
    let chosenX = 12 + Math.random() * 76;
    let chosenY = 13 + Math.random() * 70;
    let bestCandidate: { x: number; y: number; minD: number } | null = null;
    let minSpacing = 17;

    for (let attempt = 0; attempt < 60; attempt++) {
      if (attempt === 25) minSpacing = 13;
      if (attempt === 45) minSpacing = 9;

      const x = 9 + Math.random() * 82;
      const y = 13 + Math.random() * 71;
      if (isExcluded(x, y)) continue;

      let closest = Infinity;
      for (const p of placed) {
        const d = Math.hypot((x - p.x) * 1.35, y - p.y);
        if (d < closest) closest = d;
      }

      if (!bestCandidate || closest > bestCandidate.minD) {
        bestCandidate = { x, y, minD: closest };
      }

      if (closest >= minSpacing) {
        chosenX = x;
        chosenY = y;
        break;
      }
    }

    if (bestCandidate && isExcluded(chosenX, chosenY)) {
      chosenX = bestCandidate.x;
      chosenY = bestCandidate.y;
    } else if (bestCandidate && placed.length > 0) {
      // Ensure we use the best-spaced candidate if we didn't break early
      let closestChosen = Infinity;
      for (const p of placed) {
        const d = Math.hypot((chosenX - p.x) * 1.35, chosenY - p.y);
        if (d < closestChosen) closestChosen = d;
      }
      if (closestChosen < bestCandidate.minD) {
        chosenX = bestCandidate.x;
        chosenY = bestCandidate.y;
      }
    }

    placed.push({ x: chosenX, y: chosenY });
    const preset = tiers[i % tiers.length];
    const sign = Math.random() < 0.5 ? -1 : 1;
    const rot = Math.round(sign * (18 + Math.random() * 66));
    const rx = Math.round((Math.random() * 2 - 1) * 22);
    const ry = Math.round((Math.random() * 2 - 1) * 22);

    slots.push({
      ...preset,
      left: `${chosenX.toFixed(1)}%`,
      top: `${chosenY.toFixed(1)}%`,
      rot,
      rx,
      ry,
    });
  }

  return slots;
}

export const INITIAL_CARDS: GiftCardData[] = [
  { id: 0, serial: 'N° 0042', edition: 'Special Edition', message: 'With warmest wishes for a moment of pure joy.', signature: 'Always Yours', ribbon: 'left-bow' },
  { id: 1, serial: 'N° 0001', edition: 'Happy Birthday', message: 'May this year bring bold adventures and quiet magic.', signature: 'With Love', ribbon: 'left-bow' },
  { id: 2, serial: 'N° 0007', edition: 'Thank You', message: 'For every kindness that made all the difference.', signature: 'Gratefully', ribbon: 'left-bow' },
  { id: 3, serial: 'N° 0014', edition: 'Celebration', message: 'Here is to the milestones worth remembering forever.', signature: 'Cheers', ribbon: 'left-bow' },
  { id: 4, serial: 'N° 0021', edition: 'Special Edition', message: 'A small gesture for an unforgettable spirit.', signature: 'Warmly', ribbon: 'left-clean' },
  { id: 5, serial: 'N° 0028', edition: 'Celebration', message: 'Let the night sparkle as brightly as you do.', signature: 'Forever', ribbon: 'left-bow' },
  { id: 6, serial: 'N° 0033', edition: 'Happy Birthday', message: 'Wishing you laughter, wonder, and golden hours.', signature: 'Yours Truly', ribbon: 'left-clean' },
  { id: 7, serial: 'N° 0039', edition: 'Thank You', message: 'Your generosity lights up every room you enter.', signature: 'Merci', ribbon: 'left-clean' },
  { id: 8, serial: 'N° 0045', edition: 'Special Edition', message: 'Crafted to celebrate the art of giving.', signature: 'Atelier', ribbon: 'left-clean' },
  { id: 9, serial: 'N° 0052', edition: 'Celebration', message: 'Every moment is a gift when shared with you.', signature: 'Always', ribbon: 'bottom-band' },
  { id: 10, serial: 'N° 0060', edition: 'Special Edition', message: 'A timeless keepsake wrapped in crimson silk.', signature: 'With Care', ribbon: 'left-clean' },
  { id: 11, serial: 'N° 0068', edition: 'Happy Birthday', message: 'Another chapter of brilliance begins today.', signature: 'Best Wishes', ribbon: 'left-clean' },
  { id: 12, serial: 'N° 0074', edition: 'Thank You', message: 'Simply because you deserve something extraordinary.', signature: 'Sincerely', ribbon: 'left-clean' },
  { id: 13, serial: 'N° 0081', edition: 'Special Edition', message: 'Designed for the moments words cannot hold.', signature: 'Affectionately', ribbon: 'left-clean' },
  { id: 14, serial: 'N° 0089', edition: 'Celebration', message: 'Raise a glass to beauty, grace, and joy.', signature: 'À Bientôt', ribbon: 'right-clean' },
];
