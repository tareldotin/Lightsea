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
  // Generate realistic RGB + Luminance histogram curves that respond dynamically to slider settings
  const { redPath, greenPath, bluePath, lumaPath, shadowClipped, highlightClipped } = useMemo(() => {
    const bins = 48;
    const w = 276;
    const h = 84;
    const seed = photoId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

    const expShift = settings.exposure * 7;
    const contrastScale = 1 + settings.contrast / 160;
    const tempShift = settings.temp * 0.14;
    const tintShift = settings.tint * 0.1;
    const shadowLift = settings.shadows * 0.08;
    const highlightPull = settings.highlights * 0.08;
    const isBW = settings.treatment === 'bw';

    const rVals: number[] = [];
    const gVals: number[] = [];
    const bVals: number[] = [];
    const lVals: number[] = [];

    for (let i = 0; i < bins; i++) {
      const xNorm = i / (bins - 1);
      // Base bimodal + midrange photographic distribution
      const c1 = 0.25 + ((seed % 11) - 5) * 0.015;
      const c2 = 0.68 + ((seed % 7) - 3) * 0.015;

      const shift = (expShift + (xNorm < 0.4 ? shadowLift : highlightPull)) / 100;
      const xAdj = (xNorm - 0.5 - shift) * contrastScale + 0.5;

      const g1 = Math.exp(-Math.pow((xAdj - c1) / 0.16, 2));
      const g2 = Math.exp(-Math.pow((xAdj - c2) / 0.19, 2));
      const base = 0.55 * g1 + 0.65 * g2 + 0.08 * Math.sin(i * 0.7 + seed);

      const r = isBW
        ? base
        : Math.max(0.02, Math.min(1, base * (1 + tempShift * 0.04) + Math.sin(i * 0.4) * 0.04));
      const g = isBW
        ? base
        : Math.max(0.02, Math.min(1, base * (1 - tintShift * 0.03) + Math.cos(i * 0.35) * 0.03));
      const b = isBW
        ? base
        : Math.max(0.02, Math.min(1, base * (1 - tempShift * 0.04) + Math.sin(i * 0.5 + 1) * 0.04));
      const l = (r + g + b) / 3;

      rVals.push(r);
      gVals.push(g);
      bVals.push(b);
      lVals.push(l);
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
      greenPath: toAreaPath(gVals),
      bluePath: toAreaPath(bVals),
      lumaPath: toAreaPath(lVals),
      shadowClipped: settings.blacks < -45 || settings.exposure < -1.8,
      highlightClipped: settings.whites > 45 || settings.exposure > 1.8,
    };
  }, [settings, photoId]);

  return (
    <div className="bg-[#0d0d0d] border-b border-[#260000] p-2.5">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-semibold tracking-wider uppercase text-white">
          Histogram
        </span>
        <div className="flex items-center gap-2 text-[10px] text-[#a3a3a3]">
          <span className="flex items-center gap-1" title="Shadow Clipping">
            <span
              className={`w-2 h-2 inline-block border border-[#260000] ${
                shadowClipped ? 'bg-[#3b82f6]' : 'bg-[#141414]'
              }`}
            />
          </span>
          <span className="flex items-center gap-1" title="Highlight Clipping">
            <span
              className={`w-2 h-2 inline-block border border-[#260000] ${
                highlightClipped ? 'bg-[#e60000]' : 'bg-[#141414]'
              }`}
            />
          </span>
        </div>
      </div>

      {/* Histogram Graph */}
      <div className="relative w-full h-[86px] bg-[#060606] border border-[#260000] overflow-hidden">
        {/* Subtle grid lines */}
        <div className="absolute inset-0 flex justify-between pointer-events-none px-12 opacity-20">
          <div className="w-[1px] h-full bg-[#a3a3a3]" />
          <div className="w-[1px] h-full bg-[#a3a3a3]" />
          <div className="w-[1px] h-full bg-[#a3a3a3]" />
        </div>

        <svg viewBox="0 0 276 84" className="w-full h-full block" preserveAspectRatio="none">
          <path d={bluePath} fill="rgba(56, 139, 253, 0.35)" />
          <path d={greenPath} fill="rgba(63, 185, 80, 0.35)" />
          <path d={redPath} fill="rgba(230, 0, 0, 0.42)" />
          <path d={lumaPath} fill="rgba(255, 255, 255, 0.22)" stroke="rgba(255,255,255,0.45)" strokeWidth="0.8" />
        </svg>
      </div>

      {/* EXIF Readout */}
      <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#a3a3a3] font-mono">
        <span>ISO {exif.iso}</span>
        <span>{exif.focalLength}</span>
        <span>{exif.aperture}</span>
        <span>{exif.shutter}</span>
      </div>
    </div>
  );
};
