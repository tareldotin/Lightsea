export type ModuleType = 'Library' | 'Develop' | 'Export';

export type DevelopTool =
  | 'loupe'
  | 'crop'
  | 'spot'
  | 'redeye'
  | 'graduated'
  | 'radial'
  | 'brush';

export type FlagState = 'none' | 'picked' | 'rejected';

export type ColorLabel = 'none' | 'red' | 'yellow' | 'green' | 'blue' | 'purple';

export interface EditSettings {
  treatment: 'color' | 'bw';
  temp: number; // -100 to 100
  tint: number; // -100 to 100
  exposure: number; // -5 to 5
  contrast: number; // -100 to 100
  highlights: number; // -100 to 100
  shadows: number; // -100 to 100
  whites: number; // -100 to 100
  blacks: number; // -100 to 100
  texture: number; // -100 to 100
  clarity: number; // -100 to 100
  dehaze: number; // -100 to 100
  vibrance: number; // -100 to 100
  saturation: number; // -100 to 100
  toneHighlights: number; // -100 to 100
  toneLights: number; // -100 to 100
  toneDarks: number; // -100 to 100
  toneShadows: number; // -100 to 100
  sharpening: number; // 0 to 150
  noiseReduction: number; // 0 to 100
  vignette: number; // -100 to 100
  grain: number; // 0 to 100
  rotation: number; // 0, 90, 180, 270
}

export interface HistoryEntry {
  id: string;
  label: string;
  timestamp: string;
  settings: EditSettings;
}

export interface SnapshotEntry {
  id: string;
  name: string;
  timestamp: string;
  settings: EditSettings;
}

export interface PhotoExif {
  camera: string;
  lens: string;
  iso: number;
  focalLength: string;
  aperture: string;
  shutter: string;
  dimensions: string;
}

export interface PhotoItem {
  id: string;
  filename: string;
  title: string;
  src: string;
  exif: PhotoExif;
  rating: number;
  flag: FlagState;
  colorLabel: ColorLabel;
  settings: EditSettings;
  history: HistoryEntry[];
  snapshots: SnapshotEntry[];
}

export interface PresetItem {
  id: string;
  name: string;
  category: 'Red & Black Cinematic' | 'B&W Punch' | 'Vintage' | 'Portraits';
  patch: Partial<EditSettings>;
}
