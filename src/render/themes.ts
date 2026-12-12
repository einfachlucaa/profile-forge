import type { SceneName } from './scenes/index.js';

/** A complete color palette plus the default background scene of a theme. */
export interface Theme {
  name: string;
  label: string;
  appearance: 'dark' | 'light';
  /** Darkest background color (scene base). */
  bg: string;
  /** Second background color used for gradients. */
  bgAlt: string;
  /** Card / panel fill. */
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  accent3: string;
  scene: SceneName;
  /** Colors for the contribution snake: empty cell, 4 activity levels, snake. */
  snake: { dots: [string, string, string, string, string]; snake: string };
}

export type ThemeColors = Omit<Theme, 'name' | 'label' | 'appearance' | 'scene' | 'snake'>;

export const THEMES = {
  midnight: {
    label: 'Midnight',
    appearance: 'dark',
    bg: '#0b1020',
    bgAlt: '#161b3d',
    surface: '#121833',
    border: '#2a3366',
    text: '#e6e9ff',
    muted: '#9aa3d4',
    accent: '#7aa2f7',
    accent2: '#bb9af7',
    accent3: '#7dcfff',
    scene: 'starfield',
    snake: { dots: ['#161b3d', '#283470', '#3d55b0', '#5b7ee5', '#7aa2f7'], snake: '#bb9af7' },
  },
  frost: {
    label: 'Frost',
    appearance: 'dark',
    bg: '#07131f',
    bgAlt: '#0f2a3f',
    surface: '#0c1d2c',
    border: '#1f4560',
    text: '#eaf6ff',
    muted: '#8fb3c9',
    accent: '#4c8dff',
    accent2: '#7fd1ff',
    accent3: '#b8e8ff',
    scene: 'mountains',
    snake: { dots: ['#0f2a3f', '#123d5c', '#1d5f8f', '#3584d1', '#7fd1ff'], snake: '#4c8dff' },
  },
  aurora: {
    label: 'Aurora',
    appearance: 'dark',
    bg: '#050d14',
    bgAlt: '#0b1f26',
    surface: '#0a1a20',
    border: '#1b3d45',
    text: '#e8fff8',
    muted: '#8ec5b6',
    accent: '#2ee6a6',
    accent2: '#8b5cf6',
    accent3: '#22d3ee',
    scene: 'aurora',
    snake: { dots: ['#0b1f26', '#0d3b33', '#107a5a', '#1fb886', '#2ee6a6'], snake: '#8b5cf6' },
  },
  synthwave: {
    label: 'Synthwave',
    appearance: 'dark',
    bg: '#120724',
    bgAlt: '#2b0b3f',
    surface: '#1d0b33',
    border: '#4b1d6b',
    text: '#fff0fb',
    muted: '#c9a2d8',
    accent: '#ff3cac',
    accent2: '#ffb000',
    accent3: '#2de2e6',
    scene: 'synthwave',
    snake: { dots: ['#2b0b3f', '#4d1460', '#86207e', '#c72a96', '#ff3cac'], snake: '#ffb000' },
  },
  ocean: {
    label: 'Ocean',
    appearance: 'dark',
    bg: '#031322',
    bgAlt: '#05304a',
    surface: '#062236',
    border: '#0e4a6b',
    text: '#e6fbff',
    muted: '#86c3d6',
    accent: '#00c2ff',
    accent2: '#00e5c0',
    accent3: '#7cf3ff',
    scene: 'ocean',
    snake: { dots: ['#05304a', '#064a6a', '#08709a', '#0aa0d0', '#00c2ff'], snake: '#00e5c0' },
  },
  ember: {
    label: 'Ember',
    appearance: 'dark',
    bg: '#140806',
    bgAlt: '#2a0f08',
    surface: '#1f0c08',
    border: '#4a1c10',
    text: '#fff2ea',
    muted: '#d6a48f',
    accent: '#ff6b35',
    accent2: '#ffc145',
    accent3: '#ff3d5a',
    scene: 'embers',
    snake: { dots: ['#2a0f08', '#4f1a0c', '#8a2c10', '#cc4a18', '#ff6b35'], snake: '#ffc145' },
  },
  matrix: {
    label: 'Matrix',
    appearance: 'dark',
    bg: '#000805',
    bgAlt: '#001a0e',
    surface: '#00120a',
    border: '#0b3b22',
    text: '#d8ffe8',
    muted: '#6fbf8f',
    accent: '#00ff88',
    accent2: '#7dffb3',
    accent3: '#00c46a',
    scene: 'matrix',
    snake: { dots: ['#001a0e', '#003d20', '#006b38', '#00a855', '#00ff88'], snake: '#d8ffe8' },
  },
  nebula: {
    label: 'Nebula',
    appearance: 'dark',
    bg: '#0a0614',
    bgAlt: '#1d0f33',
    surface: '#150c26',
    border: '#3a2266',
    text: '#f4ecff',
    muted: '#b3a2d6',
    accent: '#c084fc',
    accent2: '#f472b6',
    accent3: '#60a5fa',
    scene: 'nebula',
    snake: { dots: ['#1d0f33', '#3a1d5c', '#5f2d91', '#8f4fd0', '#c084fc'], snake: '#f472b6' },
  },
  mono: {
    label: 'Mono',
    appearance: 'dark',
    bg: '#0a0a0a',
    bgAlt: '#161616',
    surface: '#121212',
    border: '#2a2a2a',
    text: '#f5f5f5',
    muted: '#a3a3a3',
    accent: '#ffffff',
    accent2: '#d4d4d4',
    accent3: '#737373',
    scene: 'grid',
    snake: { dots: ['#161616', '#2e2e2e', '#525252', '#8a8a8a', '#e5e5e5'], snake: '#ffffff' },
  },
  paper: {
    label: 'Paper',
    appearance: 'light',
    bg: '#f7f5f0',
    bgAlt: '#ebe6db',
    surface: '#ffffff',
    border: '#ddd5c4',
    text: '#1f1d1a',
    muted: '#6b645a',
    accent: '#2f6fed',
    accent2: '#e0533d',
    accent3: '#16a37f',
    scene: 'mesh',
    snake: { dots: ['#ebe6db', '#c9dafc', '#8fb1f6', '#5a8cf1', '#2f6fed'], snake: '#e0533d' },
  },
} as const satisfies Record<string, Omit<Theme, 'name'>>;

export type ThemeName = keyof typeof THEMES;
export const THEME_NAMES = Object.keys(THEMES) as ThemeName[];

/** Resolves a preset and applies user overrides. */
export function resolveTheme(
  name: ThemeName,
  overrides: Partial<ThemeColors> = {},
  scene?: SceneName,
): Theme {
  const base = THEMES[name];
  return {
    ...base,
    snake: { dots: [...base.snake.dots], snake: base.snake.snake },
    name,
    ...overrides,
    scene: scene ?? base.scene,
  } as Theme;
}
