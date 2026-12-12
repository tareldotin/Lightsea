import React, { useMemo } from 'react';
import type { EditSettings, PhotoExif } from '../types/lightroom';

interface HistogramPanelProps {
  settings: EditSettings;
  exif: PhotoExif;
  photoId: string;
}

export const HistogramPanel: React.FC<HistogramPanelProps> = ({
  settings,
  exif,
  photoId,
}) => {
  const { redPath, whitePath, shadowClipped, highlightClipped } = useMemo(() => {
    const bins = 56;
    const w = 276;
    const h = 82;
    const seed = photoId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

    const expShift = settings.exposure * 7;
    const contrastScale = 1 + settings.contrast / 160;
    const tempShift = settings.temp * 0.14;
    const shadowLift = settings.shadows * 0.08;
    const highlightPull = settings.highlights * 0.08;

    const rVals: number[] = [];
    const wVals: number[] = [];

    for (let i = 0; i < bins; i++) {
      const xNorm = i / (bins - 1);
      const c1 = 0.26 + ((seed % 11) - 5) * 0.014;
      const c2 = 0.67 + ((seed % 7) - 3) * 0.014;

      const shift = (expShift + (xNorm < 0.4 ? shadowLift : highlightPull)) / 100;
      const xAdj = (xNorm - 0.5 - shift) * contrastScale + 0.5;

      const g1 = Math.exp(-Math.pow((xAdj - c1) / 0.15, 2));
      const g2 = Math.exp(-Math.pow((xAdj - c2) / 0.18, 2));
      const base = 0.55 * g1 + 0.65 * g2 + 0.07 * Math.sin(i * 0.7 + seed);

      const r = Math.max(
        0.02,
        Math.min(1, base * (1 + tempShift * 0.04) + Math.sin(i * 0.42) * 0.05)
      );
      const l = Math.max(
        0.02,
        Math.min(1, base * 0.92 + Math.cos(i * 0.35) * 0.04)
      );

      rVals.push(r);
      wVals.push(l);
    }

    const toAreaPath = (vals: number[]) => {
      const pts = vals.map((v, i) => {
        const x = (i / (bins - 1)) * w;
        const y = h - Math.max(2, Math.min(h - 3, v * (h - 8)));
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      return `M 0,${h} L ${pts.join(' L ')} L ${w},${h} Z`;
    };

    return {
      redPath: toAreaPath(rVals),
      whitePath: toAreaPath(wVals),
      shadowClipped: settings.blacks < -45 || settings.exposure < -1.8,
      highlightClipped: settings.whites > 45 || settings.exposure > 1.8,
    };
  }, [settings, photoId]);

  return (
    <div className="bg-[#0d0d0d] border-b border-[#260000] p-2">
      {/* Pure Black Histogram Canvas with Red & White Waves */}
      <div className="relative w-full h-[84px] bg-black border border-[#260000] overflow-hidden">
        {/* Clipping Triangles */}
        <span
          title="Shadow Clipping"
          className={`absolute top-1 left-1 z-10 w-2 h-2 border border-[#260000] ${
            shadowClipped ? 'bg-white' : 'bg-[#141414]'
          }`}
        />
        <span
          title="Highlight Clipping"
          className={`absolute top-1 right-1 z-10 w-2 h-2 border border-[#260000] ${
            highlightClipped ? 'bg-[#ff0000]' : 'bg-[#141414]'
          }`}
        />

        {/* Subtle vertical zone dividers */}
        <div className="absolute inset-0 flex justify-between pointer-events-none px-12 opacity-15">
          <div className="w-[1px] h-full bg-white" />
          <div className="w-[1px] h-full bg-white" />
          <div className="w-[1px] h-full bg-white" />
        </div>

        <svg viewBox="0 0 276 82" className="w-full h-full block" preserveAspectRatio="none">
          <path
            d={redPath}
            fill="rgba(230, 0, 0, 0.48)"
            stroke="#ff0000"
            strokeWidth="1"
          />
          <path
            d={whitePath}
            fill="rgba(255, 255, 255, 0.25)"
            stroke="rgba(255, 255, 255, 0.85)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Small White EXIF Data */}
      <div className="mt-1.5 text-center text-[10px] text-white font-mono tracking-tight">
        ISO {exif.iso} | {exif.focalLength.replace(/\s+/g, '')} | {exif.aperture} | {exif.shutter}
      </div>
    </div>
  );
};
