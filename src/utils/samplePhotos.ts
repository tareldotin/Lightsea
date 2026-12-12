import type { EditSettings, HslValues, PhotoItem, PresetItem } from '../types/lightroom';

const ZERO_HSL: HslValues = {
  red: 0,
  orange: 0,
  yellow: 0,
  green: 0,
  aqua: 0,
  blue: 0,
  purple: 0,
  magenta: 0,
};

export const DEFAULT_SETTINGS: EditSettings = {
  treatment: 'color',
  temp: 0,
  tint: 0,
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  texture: 0,
  clarity: 0,
  dehaze: 0,
  vibrance: 0,
  saturation: 0,
  toneHighlights: 0,
  toneLights: 0,
  toneDarks: 0,
  toneShadows: 0,
  hslHue: { ...ZERO_HSL },
  hslSaturation: { ...ZERO_HSL },
  hslLuminance: { ...ZERO_HSL },
  gradingShadows: { x: 0, y: 0 },
  gradingMidtones: { x: 0, y: 0 },
  gradingHighlights: { x: 0, y: 0 },
  sharpening: 0,
  sharpeningRadius: 0,
  noiseReduction: 0,
  noiseReductionColor: 0,
  vignette: 0,
  vignetteMidpoint: 0,
  vignetteFeather: 0,
  grain: 0,
  grainSize: 0,
  grainRoughness: 0,
  rotation: 0,
};

export const PRESETS: PresetItem[] = [
  {
    id: 'preset-crimson-noir',
    name: 'Crimson Noir',
    category: 'Red & Black Cinematic',
    patch: { temp: -10, tint: 8, exposure: -0.25, contrast: 38, blacks: -22, clarity: 26, dehaze: 20, vignette: -35 },
  },
  {
    id: 'preset-obsidian-red',
    name: 'Obsidian & Ember',
    category: 'Red & Black Cinematic',
    patch: { temp: 12, contrast: 34, highlights: -24, shadows: 14, vibrance: 24, saturation: -6, vignette: -28 },
  },
  {
    id: 'preset-anamorphic-dark',
    name: 'Anamorphic Shadows',
    category: 'Red & Black Cinematic',
    patch: { exposure: -0.15, contrast: 28, highlights: -30, shadows: 18, dehaze: 18, grain: 16, vignette: -24 },
  },
  {
    id: 'preset-bw-high-contrast',
    name: 'High Contrast Punch',
    category: 'B&W Punch',
    patch: { treatment: 'bw', contrast: 48, whites: 22, blacks: -26, clarity: 34, grain: 14 },
  },
  {
    id: 'preset-bw-silver',
    name: 'Silver Gelatin',
    category: 'B&W Punch',
    patch: { treatment: 'bw', exposure: 0.1, contrast: 28, shadows: 18, highlights: -16, vignette: -22, grain: 22 },
  },
  {
    id: 'preset-bw-dramatic',
    name: 'Dramatic Monochrome',
    category: 'B&W Punch',
    patch: { treatment: 'bw', contrast: 55, dehaze: 25, blacks: -30, clarity: 40, vignette: -30 },
  },
  {
    id: 'preset-vintage-film',
    name: 'Kodachrome 64',
    category: 'Vintage',
    patch: { temp: 14, tint: -6, contrast: 16, blacks: 18, highlights: -18, saturation: -8, grain: 28, vignette: -20 },
  },
  {
    id: 'preset-faded-matte',
    name: 'Faded Matte 70s',
    category: 'Vintage',
    patch: { contrast: -12, blacks: 32, shadows: 22, highlights: -15, saturation: -18, grain: 20 },
  },
  {
    id: 'preset-warm-analog',
    name: 'Warm Analog',
    category: 'Vintage',
    patch: { temp: 24, tint: 4, exposure: 0.1, highlights: -20, blacks: 14, grain: 24, vignette: -15 },
  },
  {
    id: 'preset-portrait-soft',
    name: 'Soft Studio Skin',
    category: 'Portraits',
    patch: { temp: 8, exposure: 0.2, contrast: 10, highlights: -15, shadows: 24, texture: -12, clarity: -8, vibrance: 14 },
  },
  {
    id: 'preset-portrait-editorial',
    name: 'Editorial Crisp',
    category: 'Portraits',
    patch: { contrast: 22, highlights: -18, shadows: 16, clarity: 18, vibrance: 10, saturation: -8, vignette: -18 },
  },
  {
    id: 'preset-portrait-golden',
    name: 'Golden Rim Light',
    category: 'Portraits',
    patch: { temp: 26, tint: 6, exposure: 0.15, highlights: -22, shadows: 22, vibrance: 18, vignette: -14 },
  },
];

let cachedPhotos: PhotoItem[] | null = null;

export function getInitialPhotos(): PhotoItem[] {
  if (cachedPhotos) return cachedPhotos;

  const specs = [
    {
      id: 'photo-1',
      filename: 'DSC_4821.ARW',
      title: 'Alpine Dawn',
      src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=85',
      rating: 5,
      flag: 'picked' as const,
      colorLabel: 'red' as const,
      exif: {
        camera: 'Sony α7R V',
        lens: 'FE 24-70mm f/2.8 GM II',
        iso: 100,
        focalLength: '35 mm',
        aperture: 'f/8.0',
        shutter: '1/125 sec',
        dimensions: '9504 × 6336',
      },
    },
    {
      id: 'photo-2',
      filename: 'DSC_4829.ARW',
      title: 'Shinjuku Rain',
      src: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1400&q=85',
      rating: 4,
      flag: 'picked' as const,
      colorLabel: 'yellow' as const,
      exif: {
        camera: 'Sony α7R V',
        lens: 'FE 35mm f/1.4 GM',
        iso: 800,
        focalLength: '35 mm',
        aperture: 'f/1.8',
        shutter: '1/160 sec',
        dimensions: '9504 × 6336',
      },
    },
    {
      id: 'photo-3',
      filename: 'DSC_4834.ARW',
      title: 'Editorial Portrait',
      src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1400&q=85',
      rating: 5,
      flag: 'none' as const,
      colorLabel: 'green' as const,
      exif: {
        camera: 'Sony α7R V',
        lens: 'FE 85mm f/1.4 GM',
        iso: 160,
        focalLength: '85 mm',
        aperture: 'f/2.0',
        shutter: '1/250 sec',
        dimensions: '9504 × 6336',
      },
    },
    {
      id: 'photo-4',
      filename: 'DSC_4852.ARW',
      title: 'Nordic Ridge',
      src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85',
      rating: 4,
      flag: 'picked' as const,
      colorLabel: 'none' as const,
      exif: {
        camera: 'Leica Q3',
        lens: 'Summilux 28mm f/1.7',
        iso: 100,
        focalLength: '28 mm',
        aperture: 'f/5.6',
        shutter: '1/500 sec',
        dimensions: '9520 × 6336',
      },
    },
  ];

  cachedPhotos = specs.map((s) => ({
    id: s.id,
    filename: s.filename,
    title: s.title,
    src: s.src,
    exif: s.exif,
    rating: s.rating,
    flag: s.flag,
    colorLabel: s.colorLabel,
    settings: { ...DEFAULT_SETTINGS },
    history: [
      {
        id: `${s.id}-import`,
        label: 'Import',
        timestamp: '18:24:10',
        settings: { ...DEFAULT_SETTINGS },
      },
    ],
    snapshots: [],
  }));

  return cachedPhotos;
}

export function computeCssFilter(s: EditSettings): string {
  const hslLumAvg =
    Object.values(s.hslLuminance).reduce((a, b) => a + b, 0) / 8;
  const hslSatAvg =
    Object.values(s.hslSaturation).reduce((a, b) => a + b, 0) / 8;
  const hslHueAvg =
    Object.values(s.hslHue).reduce((a, b) => a + b, 0) / 8;

  const brightness = Math.max(
    0.1,
    1 +
      s.exposure * 0.25 +
      (s.highlights + s.shadows) * 0.0014 +
      (s.whites - s.blacks) * 0.001 +
      (s.toneLights - s.toneDarks) * 0.001 +
      hslLumAvg * 0.0025
  );

  const contrast = Math.max(
    0.15,
    1 +
      (s.contrast +
        s.clarity * 0.38 +
        s.texture * 0.2 +
        s.dehaze * 0.42 +
        s.sharpening * 0.14 +
        s.toneHighlights * 0.15 -
        s.toneShadows * 0.15) /
        100
  );

  const saturate =
    s.treatment === 'bw'
      ? 0
      : Math.max(
          0,
          1 +
            (s.saturation +
              s.vibrance * 0.65 +
              s.dehaze * 0.15 +
              hslSatAvg * 0.6) /
              100
        );

  const sepia = s.temp > 0 ? Math.min(0.55, s.temp * 0.004) : 0;
  const hueRotate = s.tint * 0.35 + (s.temp < 0 ? s.temp * 0.25 : 0) + hslHueAvg * 0.4;
  const blurPx = s.noiseReduction > 0 ? (s.noiseReduction / 100) * 1.8 : 0;

  return `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${saturate.toFixed(3)}) sepia(${sepia.toFixed(3)}) hue-rotate(${hueRotate.toFixed(1)}deg)${blurPx > 0 ? ` blur(${blurPx.toFixed(2)}px)` : ''}`;
}
