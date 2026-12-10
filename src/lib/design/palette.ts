export interface PosterPalette {
  base: string;
  ink: string;
  accent: string;
}

/**
 * A curated set of cinematic palettes used to tint generated poster artwork
 * for every title in the local library. No remote artwork is required, which
 * keeps LocalStream fast and fully functional on an offline network.
 */
export const posterPalettes: PosterPalette[] = [
  { base: '#0d0506', ink: '#fff4ef', accent: '#ffb38f' },
  { base: '#020b0c', ink: '#effffb', accent: '#8cf5e4' },
  { base: '#08050f', ink: '#f7f2ff', accent: '#d8c7ff' },
  { base: '#0b0703', ink: '#fff9ed', accent: '#ffd58a' },
  { base: '#030a06', ink: '#f0fff7', accent: '#9af7c7' },
  { base: '#04080f', ink: '#f1f7ff', accent: '#b7d7ff' },
  { base: '#080506', ink: '#fff2f5', accent: '#ffc5d0' },
  { base: '#05090b', ink: '#f0feff', accent: '#b9f5ff' },
  { base: '#0b0804', ink: '#fff8f0', accent: '#ffd1a3' },
  { base: '#0a060d', ink: '#fdf2ff', accent: '#f5c2ff' },
];

function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getPosterPalette(seed: string): PosterPalette {
  return posterPalettes[hashString(seed || 'localstream') % posterPalettes.length];
}

export function getPosterSerial(seed: string) {
  return (hashString(`${seed}-serial`) % 900 + 100).toString();
}

export function paletteStyle(palette: PosterPalette) {
  return {
    '--p-base': palette.base,
    '--p-ink': palette.ink,
    '--p-accent': palette.accent,
  } as React.CSSProperties;
}