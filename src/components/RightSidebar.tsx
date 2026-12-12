import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Crop,
  CircleDot,
  Eye,
  Sliders,
  Circle,
  Brush,
  RotateCcw,
  Copy,
} from 'lucide-react';
import type { DevelopTool, EditSettings, PhotoExif } from '../types/lightroom';
import { HistogramPanel } from './HistogramPanel';
import { SliderRow } from './SliderRow';

interface RightSidebarProps {
  photoId: string;
  settings: EditSettings;
  exif: PhotoExif;
  activeTool: DevelopTool;
  onSelectTool: (tool: DevelopTool) => void;
  onUpdateSetting: <K extends keyof EditSettings>(key: K, value: EditSettings[K]) => void;
  onCommitHistory: (label: string) => void;
  onResetAll: () => void;
  onCopyPrevious: () => void;
}

const TOOLS: { id: DevelopTool; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'crop', label: 'Crop Overlay (R)', Icon: Crop },
  { id: 'spot', label: 'Spot Removal (Q)', Icon: CircleDot },
  { id: 'redeye', label: 'Red Eye Correction', Icon: Eye },
  { id: 'graduated', label: 'Graduated Filter (M)', Icon: Sliders },
  { id: 'radial', label: 'Radial Filter (Shift+M)', Icon: Circle },
  { id: 'brush', label: 'Adjustment Brush (K)', Icon: Brush },
];

export const RightSidebar: React.FC<RightSidebarProps> = ({
  photoId,
  settings,
  exif,
  activeTool,
  onSelectTool,
  onUpdateSetting,
  onCommitHistory,
  onResetAll,
  onCopyPrevious,
}) => {
  const [basicOpen, setBasicOpen] = useState(true);
  const [toneCurveOpen, setToneCurveOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [effectsOpen, setEffectsOpen] = useState(false);

  // Tone Curve SVG path
  const p0y = 100;
  const p1y = 75 - settings.toneShadows * 0.2;
  const p2y = 50 - settings.toneDarks * 0.15 + settings.toneLights * 0.15;
  const p3y = 25 - settings.toneHighlights * 0.2;
  const p4y = 0;
  const curvePath = `M 0,${p0y} C 20,${p1y} 45,${p2y} 50,50 C 55,${p2y} 80,${p3y} 100,${p4y}`;

  return (
    <aside className="w-[300px] min-w-[300px] h-full bg-[#0d0d0d] border-l border-[#260000] flex flex-col overflow-hidden select-none">
      {/* Histogram */}
      <HistogramPanel settings={settings} exif={exif} photoId={photoId} />

      {/* Tool Strip */}
      <div className="h-8 min-h-[32px] px-2 bg-[#141414] border-b border-[#260000] flex items-center justify-between">
        {TOOLS.map(({ id, label, Icon }) => {
          const isActive = activeTool === id;
          return (
            <button
              key={id}
              type="button"
              title={label}
              onClick={() => onSelectTool(isActive ? 'loupe' : id)}
              className={`w-8 h-6 rounded-[2px] flex items-center justify-center transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#260000] text-[#e60000] border border-[#e60000]'
                  : 'text-[#a3a3a3] hover:text-white hover:bg-[#1a1a1a]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>

      {/* Scrollable Adjustment Panels */}
      <div className="flex-1 overflow-y-auto lr-scroll">
        {/* BASIC PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setBasicOpen(!basicOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {basicOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#e60000]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#a3a3a3]" />
              )}
              Basic
            </span>
            <span className="text-[10px] text-[#a3a3a3] font-normal">
              {settings.treatment === 'bw' ? 'B&W' : 'Color'}
            </span>
          </button>

          {basicOpen && (
            <div className="p-2.5 space-y-3 bg-[#0d0d0d]">
              {/* Treatment */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#260000]/70">
                <span className="text-[11px] text-[#a3a3a3]">Treatment:</span>
                <div className="flex items-center gap-1">
                  {(['color', 'bw'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        onUpdateSetting('treatment', mode);
                        onCommitHistory(`Treatment: ${mode === 'bw' ? 'B&W' : 'Color'}`);
                      }}
                      className={`px-2.5 py-0.5 text-[10px] rounded-[2px] border transition-colors cursor-pointer ${
                        settings.treatment === mode
                          ? 'bg-[#990000] border-[#e60000] text-white font-semibold'
                          : 'bg-[#141414] border-[#260000] text-[#a3a3a3] hover:text-white'
                      }`}
                    >
                      {mode === 'bw' ? 'Black & White' : 'Color'}
                    </button>
                  ))}
                </div>
              </div>

              {/* White Balance */}
              <div className="space-y-1 pb-2 border-b border-[#260000]/70">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#a3a3a3] mb-1">
                  White Balance
                </div>
                <SliderRow
                  label="Temp"
                  value={settings.temp}
                  min={-100}
                  max={100}
                  trackGradient="linear-gradient(to right, #2563eb 0%, #525252 50%, #eab308 100%)"
                  onChange={(v) => onUpdateSetting('temp', v)}
                  onCommit={() => onCommitHistory(`Temp ${settings.temp > 0 ? `+${settings.temp}` : settings.temp}`)}
                />
                <SliderRow
                  label="Tint"
                  value={settings.tint}
                  min={-100}
                  max={100}
                  trackGradient="linear-gradient(to right, #16a34a 0%, #525252 50%, #d946ef 100%)"
                  onChange={(v) => onUpdateSetting('tint', v)}
                  onCommit={() => onCommitHistory(`Tint ${settings.tint > 0 ? `+${settings.tint}` : settings.tint}`)}
                />
              </div>

              {/* Tone */}
              <div className="space-y-1 pb-2 border-b border-[#260000]/70">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#a3a3a3] mb-1">
                  Tone
                </div>
                <SliderRow
                  label="Exposure"
                  value={settings.exposure}
                  min={-5}
                  max={5}
                  step={0.05}
                  formatValue={(v) => (v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2))}
                  onChange={(v) => onUpdateSetting('exposure', v)}
                  onCommit={() => onCommitHistory(`Exposure ${settings.exposure > 0 ? `+${settings.exposure.toFixed(2)}` : settings.exposure.toFixed(2)}`)}
                />
                <SliderRow
                  label="Contrast"
                  value={settings.contrast}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('contrast', v)}
                  onCommit={() => onCommitHistory(`Contrast ${settings.contrast > 0 ? `+${settings.contrast}` : settings.contrast}`)}
                />
                <SliderRow
                  label="Highlights"
                  value={settings.highlights}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('highlights', v)}
                  onCommit={() => onCommitHistory(`Highlights ${settings.highlights > 0 ? `+${settings.highlights}` : settings.highlights}`)}
                />
                <SliderRow
                  label="Shadows"
                  value={settings.shadows}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('shadows', v)}
                  onCommit={() => onCommitHistory(`Shadows ${settings.shadows > 0 ? `+${settings.shadows}` : settings.shadows}`)}
                />
                <SliderRow
                  label="Whites"
                  value={settings.whites}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('whites', v)}
                  onCommit={() => onCommitHistory(`Whites ${settings.whites > 0 ? `+${settings.whites}` : settings.whites}`)}
                />
                <SliderRow
                  label="Blacks"
                  value={settings.blacks}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('blacks', v)}
                  onCommit={() => onCommitHistory(`Blacks ${settings.blacks > 0 ? `+${settings.blacks}` : settings.blacks}`)}
                />
              </div>

              {/* Presence */}
              <div className="space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#a3a3a3] mb-1">
                  Presence
                </div>
                <SliderRow
                  label="Texture"
                  value={settings.texture}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('texture', v)}
                  onCommit={() => onCommitHistory('Texture')}
                />
                <SliderRow
                  label="Clarity"
                  value={settings.clarity}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('clarity', v)}
                  onCommit={() => onCommitHistory('Clarity')}
                />
                <SliderRow
                  label="Dehaze"
                  value={settings.dehaze}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('dehaze', v)}
                  onCommit={() => onCommitHistory('Dehaze')}
                />
                <SliderRow
                  label="Vibrance"
                  value={settings.vibrance}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('vibrance', v)}
                  onCommit={() => onCommitHistory('Vibrance')}
                />
                <SliderRow
                  label="Saturation"
                  value={settings.saturation}
                  min={-100}
                  max={100}
                  trackGradient="linear-gradient(to right, #525252 0%, #990000 50%, #e60000 100%)"
                  onChange={(v) => onUpdateSetting('saturation', v)}
                  onCommit={() => onCommitHistory('Saturation')}
                />
              </div>
            </div>
          )}
        </section>

        {/* TONE CURVE PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setToneCurveOpen(!toneCurveOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {toneCurveOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#e60000]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#a3a3a3]" />
              )}
              Tone Curve
            </span>
          </button>

          {toneCurveOpen && (
            <div className="p-2.5 space-y-2 bg-[#0d0d0d]">
              <div className="w-full h-[110px] bg-[#060606] border border-[#260000] relative">
                <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                  {/* Grid */}
                  <line x1="25" y1="0" x2="25" y2="100" stroke="#1f1f1f" strokeWidth="0.6" />
                  <line x1="50" y1="0" x2="50" y2="100" stroke="#1f1f1f" strokeWidth="0.6" />
                  <line x1="75" y1="0" x2="75" y2="100" stroke="#1f1f1f" strokeWidth="0.6" />
                  <line x1="0" y1="25" x2="100" y2="25" stroke="#1f1f1f" strokeWidth="0.6" />
                  <line x1="0" y1="50" x2="100" y2="50" stroke="#1f1f1f" strokeWidth="0.6" />
                  <line x1="0" y1="75" x2="100" y2="75" stroke="#1f1f1f" strokeWidth="0.6" />
                  {/* Diagonal reference */}
                  <line x1="0" y1="100" x2="100" y2="0" stroke="#333333" strokeWidth="0.7" strokeDasharray="2 2" />
                  {/* Active curve */}
                  <path d={curvePath} fill="none" stroke="#e60000" strokeWidth="1.8" />
                </svg>
              </div>
              <SliderRow
                label="Highlights"
                value={settings.toneHighlights}
                min={-100}
                max={100}
                onChange={(v) => onUpdateSetting('toneHighlights', v)}
                onCommit={() => onCommitHistory('Tone Curve Highlights')}
              />
              <SliderRow
                label="Lights"
                value={settings.toneLights}
                min={-100}
                max={100}
                onChange={(v) => onUpdateSetting('toneLights', v)}
                onCommit={() => onCommitHistory('Tone Curve Lights')}
              />
              <SliderRow
                label="Darks"
                value={settings.toneDarks}
                min={-100}
                max={100}
                onChange={(v) => onUpdateSetting('toneDarks', v)}
                onCommit={() => onCommitHistory('Tone Curve Darks')}
              />
              <SliderRow
                label="Shadows"
                value={settings.toneShadows}
                min={-100}
                max={100}
                onChange={(v) => onUpdateSetting('toneShadows', v)}
                onCommit={() => onCommitHistory('Tone Curve Shadows')}
              />
            </div>
          )}
        </section>

        {/* DETAIL PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setDetailOpen(!detailOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {detailOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#e60000]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#a3a3a3]" />
              )}
              Detail
            </span>
          </button>

          {detailOpen && (
            <div className="p-2.5 space-y-1.5 bg-[#0d0d0d]">
              <SliderRow
                label="Sharpening"
                value={settings.sharpening}
                min={0}
                max={150}
                defaultValue={25}
                formatValue={(v) => `${v}`}
                onChange={(v) => onUpdateSetting('sharpening', v)}
                onCommit={() => onCommitHistory('Sharpening')}
              />
              <SliderRow
                label="Noise Reduction"
                value={settings.noiseReduction}
                min={0}
                max={100}
                defaultValue={0}
                formatValue={(v) => `${v}`}
                onChange={(v) => onUpdateSetting('noiseReduction', v)}
                onCommit={() => onCommitHistory('Noise Reduction')}
              />
            </div>
          )}
        </section>

        {/* EFFECTS PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setEffectsOpen(!effectsOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {effectsOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#e60000]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#a3a3a3]" />
              )}
              Effects
            </span>
          </button>

          {effectsOpen && (
            <div className="p-2.5 space-y-1.5 bg-[#0d0d0d]">
              <SliderRow
                label="Post-Crop Vignetting"
                value={settings.vignette}
                min={-100}
                max={100}
                onChange={(v) => onUpdateSetting('vignette', v)}
                onCommit={() => onCommitHistory('Vignetting')}
              />
              <SliderRow
                label="Grain Amount"
                value={settings.grain}
                min={0}
                max={100}
                defaultValue={0}
                formatValue={(v) => `${v}`}
                onChange={(v) => onUpdateSetting('grain', v)}
                onCommit={() => onCommitHistory('Film Grain')}
              />
            </div>
          )}
        </section>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="h-9 min-h-[36px] px-2.5 bg-[#141414] border-t border-[#260000] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onCopyPrevious}
          className="flex-1 h-6 bg-[#0d0d0d] hover:bg-[#1f0505] border border-[#260000] hover:border-[#990000] rounded-[2px] text-[11px] text-[#a3a3a3] hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Copy className="w-3 h-3" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          onClick={onResetAll}
          className="flex-1 h-6 bg-[#990000] hover:bg-[#e60000] border border-[#e60000] rounded-[2px] text-[11px] text-white font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>
    </aside>
  );
};
