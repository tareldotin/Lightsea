import type { EditSettings, PhotoItem, PresetItem } from '../types/lightroom';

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
  sharpening: 25,
  noiseReduction: 0,
  vignette: 0,
  grain: 0,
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

function drawMountainLandscape(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  sky.addColorStop(0, '#0b1628');
  sky.addColorStop(0.35, '#2b395c');
  sky.addColorStop(0.68, '#b85d43');
  sky.addColorStop(1, '#f4a261');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun glow
  const sun = ctx.createRadialGradient(w * 0.68, h * 0.44, 10, w * 0.68, h * 0.44, w * 0.35);
  sun.addColorStop(0, 'rgba(255, 238, 195, 0.95)');
  sun.addColorStop(0.25, 'rgba(255, 168, 92, 0.45)');
  sun.addColorStop(1, 'rgba(255, 120, 60, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Distant mountain range
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  const peaks1 = [0.08, 0.52, 0.18, 0.44, 0.28, 0.54, 0.42, 0.38, 0.56, 0.48, 0.72, 0.35, 0.86, 0.47, 1, 0.56];
  for (let i = 0; i < peaks1.length; i += 2) {
    ctx.lineTo(w * peaks1[i], h * peaks1[i + 1]);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = '#2c293e';
  ctx.fill();

  // Mid mountain range
  ctx.beginPath();
  ctx.moveTo(0, h * 0.7);
  const peaks2 = [0.12, 0.58, 0.24, 0.64, 0.36, 0.51, 0.5, 0.61, 0.64, 0.49, 0.8, 0.62, 0.94, 0.54, 1, 0.65];
  for (let i = 0; i < peaks2.length; i += 2) {
    ctx.lineTo(w * peaks2[i], h * peaks2[i + 1]);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = '#181a26';
  ctx.fill();

  // Alpine lake
  const lake = ctx.createLinearGradient(0, h * 0.66, 0, h);
  lake.addColorStop(0, '#3a3449');
  lake.addColorStop(0.35, '#8c5347');
  lake.addColorStop(1, '#0c0e14');
  ctx.fillStyle = lake;
  ctx.fillRect(0, h * 0.66, w, h * 0.34);

  // Foreground ridge
  ctx.beginPath();
  ctx.moveTo(0, h * 0.78);
  ctx.lineTo(w * 0.25, h * 0.71);
  ctx.lineTo(w * 0.45, h * 0.84);
  ctx.lineTo(w * 0.75, h * 0.88);
  ctx.lineTo(w, h * 0.76);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = '#07080c';
  ctx.fill();
}

function drawNeonStreet(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#070913');
  bg.addColorStop(0.6, '#130b24');
  bg.addColorStop(1, '#09090d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Buildings
  const buildings = [
    { x: 0, bw: 0.16, bh: 0.68, color: '#0f121f' },
    { x: 0.16, bw: 0.14, bh: 0.54, color: '#141729' },
    { x: 0.3, bw: 0.12, bh: 0.42, color: '#0c0e1a' },
    { x: 0.58, bw: 0.14, bh: 0.48, color: '#121426' },
    { x: 0.72, bw: 0.15, bh: 0.64, color: '#0f101c' },
    { x: 0.87, bw: 0.13, bh: 0.72, color: '#141624' },
  ];
  for (const b of buildings) {
    ctx.fillStyle = b.color;
    ctx.fillRect(w * b.x, h * (1 - b.bh), w * b.bw, h * b.bh);
  }

  // Neon glows
  const glows = [
    { x: 0.22, y: 0.44, r: 0.22, c1: 'rgba(255, 30, 86, 0.55)', c2: 'rgba(255, 30, 86, 0)' },
    { x: 0.74, y: 0.38, r: 0.24, c1: 'rgba(0, 229, 255, 0.5)', c2: 'rgba(0, 229, 255, 0)' },
    { x: 0.5, y: 0.65, r: 0.28, c1: 'rgba(255, 136, 0, 0.32)', c2: 'rgba(255, 136, 0, 0)' },
  ];
  for (const g of glows) {
    const gr = ctx.createRadialGradient(w * g.x, h * g.y, 4, w * g.x, h * g.y, w * g.r);
    gr.addColorStop(0, g.c1);
    gr.addColorStop(1, g.c2);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
  }

  // Neon signs
  ctx.fillStyle = '#ff1e56';
  ctx.fillRect(w * 0.17, h * 0.35, w * 0.08, h * 0.14);
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(w * 0.73, h * 0.28, w * 0.07, h * 0.18);
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(w * 0.36, h * 0.47, w * 0.05, h * 0.08);

  // Wet street reflections
  const street = ctx.createLinearGradient(0, h * 0.65, 0, h);
  street.addColorStop(0, '#101018');
  street.addColorStop(1, '#050508');
  ctx.fillStyle = street;
  ctx.fillRect(0, h * 0.65, w, h * 0.35);

  for (let i = 0; i < 26; i++) {
    const rx = (i * 0.039) % 1;
    const ry = 0.68 + ((i * 17) % 30) * 0.01;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 30, 86, 0.28)' : 'rgba(0, 229, 255, 0.25)';
    ctx.fillRect(w * rx, h * ry, w * 0.045, h * 0.012);
  }
}

function drawCoastalSunset(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
  sky.addColorStop(0, '#1d2d44');
  sky.addColorStop(0.45, '#744253');
  sky.addColorStop(0.8, '#e07a5f');
  sky.addColorStop(1, '#f2cc8f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.56);

  // Sun disc
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.49, w * 0.055, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();

  // Ocean
  const sea = ctx.createLinearGradient(0, h * 0.56, 0, h);
  sea.addColorStop(0, '#4f3a4b');
  sea.addColorStop(0.4, '#243045');
  sea.addColorStop(1, '#0d131f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  // Sun reflection column on water
  for (let i = 0; i < 24; i++) {
    const y = h * (0.57 + i * 0.016);
    const width = w * (0.04 + (i % 5) * 0.018);
    ctx.fillStyle = `rgba(255, 220, 165, ${0.55 - i * 0.02})`;
    ctx.fillRect(w * 0.5 - width / 2, y, width, 4);
  }

  // Sea stack silhouette
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h * 0.62);
  ctx.lineTo(w * 0.19, h * 0.37);
  ctx.lineTo(w * 0.25, h * 0.43);
  ctx.lineTo(w * 0.29, h * 0.62);
  ctx.closePath();
  ctx.fillStyle = '#11131c';
  ctx.fill();
}

function drawForestMist(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1c2a24');
  bg.addColorStop(0.5, '#3b5249');
  bg.addColorStop(1, '#0e1613');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // God rays
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const grad = ctx.createLinearGradient(w * (0.2 + i * 0.14), 0, w * (0.35 + i * 0.14), h);
    grad.addColorStop(0, 'rgba(218, 240, 220, 0.22)');
    grad.addColorStop(1, 'rgba(218, 240, 220, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(w * (0.18 + i * 0.14), 0);
    ctx.lineTo(w * (0.25 + i * 0.14), 0);
    ctx.lineTo(w * (0.44 + i * 0.14), h);
    ctx.lineTo(w * (0.31 + i * 0.14), h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Pine silhouettes in layers
  const layers = [
    { base: 0.68, color: '#273a32', count: 14 },
    { base: 0.78, color: '#192620', count: 10 },
    { base: 0.9, color: '#0a100d', count: 7 },
  ];
  for (const l of layers) {
    ctx.fillStyle = l.color;
    for (let i = 0; i < l.count; i++) {
      const cx = (w / l.count) * (i + 0.5);
      const th = h * (0.28 + ((i * 7) % 5) * 0.04);
      ctx.beginPath();
      ctx.moveTo(cx, h * l.base - th);
      ctx.lineTo(cx - w * 0.06, h);
      ctx.lineTo(cx + w * 0.06, h);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawArchitecturalMono(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0a0b0e');
  bg.addColorStop(0.5, '#2b303a');
  bg.addColorStop(1, '#08090c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Brutalist concrete geometry
  ctx.fillStyle = '#404654';
  ctx.beginPath();
  ctx.moveTo(w * 0.12, h);
  ctx.lineTo(w * 0.34, h * 0.16);
  ctx.lineTo(w * 0.65, h * 0.25);
  ctx.lineTo(w * 0.52, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1b1f26';
  ctx.beginPath();
  ctx.moveTo(w * 0.52, h);
  ctx.lineTo(w * 0.65, h * 0.25);
  ctx.lineTo(w * 0.88, h * 0.36);
  ctx.lineTo(w * 0.82, h);
  ctx.closePath();
  ctx.fill();

  // Window grid
  ctx.fillStyle = '#d8dee9';
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillRect(w * (0.34 + col * 0.06), h * (0.3 + row * 0.11), w * 0.032, h * 0.065);
    }
  }
}

function drawDesertDunes(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.52);
  sky.addColorStop(0, '#1b3a5c');
  sky.addColorStop(0.65, '#6b8fa8');
  sky.addColorStop(1, '#e8c49a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.55);

  // Sunlit dune
  ctx.beginPath();
  ctx.moveTo(0, h * 0.55);
  ctx.quadraticCurveTo(w * 0.32, h * 0.34, w * 0.62, h * 0.56);
  ctx.quadraticCurveTo(w * 0.82, h * 0.68, w, h * 0.48);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  const dune1 = ctx.createLinearGradient(0, h * 0.35, w, h);
  dune1.addColorStop(0, '#e39d5c');
  dune1.addColorStop(1, '#8c4a27');
  ctx.fillStyle = dune1;
  ctx.fill();

  // Shadowed foreground dune
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.quadraticCurveTo(w * 0.45, h * 0.54, w, h * 0.78);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = '#3d1f12';
  ctx.fill();
}

function renderSampleDataUrl(drawer: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawer(ctx, canvas.width, canvas.height);
  }
  return canvas.toDataURL('image/jpeg', 0.92);
}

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
  const brightness = Math.max(0.1, 1 + s.exposure * 0.25 + (s.highlights + s.shadows) * 0.0012 + (s.whites - s.blacks) * 0.0008);
  const contrast = Math.max(0.15, 1 + (s.contrast + s.clarity * 0.35 + s.dehaze * 0.4 + s.toneHighlights * 0.15 - s.toneDarks * 0.15) / 100);
  const saturate = s.treatment === 'bw'
    ? 0
    : Math.max(0, 1 + (s.saturation + s.vibrance * 0.65 + s.dehaze * 0.15) / 100);
  const sepia = s.temp > 0 ? Math.min(0.45, s.temp * 0.0035) : 0;
  const hueRotate = s.tint * 0.35 + (s.temp < 0 ? s.temp * 0.2 : 0);

  return `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${saturate.toFixed(3)}) sepia(${sepia.toFixed(3)}) hue-rotate(${hueRotate.toFixed(1)}deg)`;
}
