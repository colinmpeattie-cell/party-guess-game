// Arcade Night (picked 2026-12-20). Background is a rich purple, never near-black.
export const C = {
  bg: '#2B1A52',
  card: '#3D2A6E',
  cardHi: '#4F3A8A',
  text: '#FFFFFF',
  dim: '#C3B6E8',
  accent: '#FF2E88',
  accent2: '#22E4FF',
  lime: '#B6FF3B',
  green: '#19C26B',
  red: '#E5293B',
  grey: '#6A6290',
  gold: '#FFD23F',
  purple: '#8B5CF6',
};

export const AVATAR_COLORS = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#00ACC1', '#1E63D6', '#8E24AA', '#D81B60'];

/** The four answer cards, in slot order. `hi` is the spotlight, `floor` the ground, `lo` the edge. */
export const CARDS = [
  { face: '#4FC3FF', bg: '#6CCBFF', hi: '#C2ECFF', floor: '#2F8FE0', lo: '#1B6FC0' },
  { face: '#FF4F93', bg: '#D1306F', hi: '#FF7FB0', floor: '#8F1B4C', lo: '#A81F58' },
  { face: '#FFB020', bg: '#E08A1C', hi: '#FFC75A', floor: '#9C5414', lo: '#B06A10' },
  { face: '#63F03C', bg: '#2FAE3A', hi: '#83F25E', floor: '#1C7430', lo: '#279A1C' },
] as const;
export const INK = '#031B21';
export const CREAM = '#FFF6E0';

/** Fonts. Display = chunky arcade face for titles, buttons and big numbers; Nunito for the rest. */
export const F = {
  display: 'LilitaOne_400Regular',
  heavy: 'Nunito_800ExtraBold',
  bold: 'Nunito_700Bold',
  body: 'Nunito_600SemiBold',
  pixel: 'Jersey10_400Regular',
};
