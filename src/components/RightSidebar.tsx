import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Crop,
  CircleDot,
  Eye,
  Circle,
  Sliders,
  RotateCcw,
  Copy,
} from 'lucide-react';
import type {
  ColorWheelOffset,
  DevelopTool,
  EditSettings,
  HslColorKey,
  PhotoExif,
} from '../types/lightroom';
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
  { id: 'crop', label: 'Crop & Straighten (R)', Icon: Crop },
  { id: 'spot', label: 'Spot Removal (Q)', Icon: CircleDot },
  { id: 'redeye', label: 'Red Eye Correction', Icon: Eye },
  { id: 'radial', label: 'Masking (Shift+W)', Icon: Circle },
  { id: 'graduated', label: 'Graduated Filters (M)', Icon: Sliders },
];

type ToneChannel = 'RGB' | 'Red' | 'Green' | 'Blue';
type HslTab = 'Hue' | 'Saturation' | 'Luminance' | 'All';

const HSL_COLORS: { key: HslColorKey; label: string; gradient: string }[] = [
  { key: 'red', label: 'Red', gradient: 'linear-gradient(to right, #3a1820 0%, #5e1818 50%, #7a2c14 100%)' },
  { key: 'orange', label: 'Orange', gradient: 'linear-gradient(to right, #5e1a18 0%, #7a3b14 50%, #785b18 100%)' },
  { key: 'yellow', label: 'Yellow', gradient: 'linear-gradient(to right, #7a4414 0%, #736b1a 50%, #446620 100%)' },
  { key: 'green', label: 'Green', gradient: 'linear-gradient(to right, #6b6b1c 0%, #245c2a 50%, #1c5c4a 100%)' },
  { key: 'aqua', label: 'Aqua', gradient: 'linear-gradient(to right, #225c30 0%, #1a5c5c 50%, #1c446b 100%)' },
  { key: 'blue', label: 'Blue', gradient: 'linear-gradient(to right, #1a586b 0%, #1c346b 50%, #3d226b 100%)' },
  { key: 'purple', label: 'Purple', gradient: 'linear-gradient(to right, #1c2e6b 0%, #48206b 50%, #6b1c58 100%)' },
  { key: 'magenta', label: 'Magenta', gradient: 'linear-gradient(to right, #48206b 0%, #6b1c4e 50%, #6b1a22 100%)' },
];

const ColorGradingWheel: React.FC<{
  label: string;
  offset: ColorWheelOffset;
  onChange: (next: ColorWheelOffset) => void;
  onCommit: () => void;
}> = ({ label, offset, onChange, onCommit }) => {
  const handlePointer = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    let dx = (e.clientX - rect.left - cx) / (cx - 4);
    let dy = (e.clientY - rect.top - cy) / (cy - 4);
    const dist = Math.hypot(dx, dy);
    if (dist > 1) {
      dx /= dist;
      dy /= dist;
    }
    onChange({ x: Number(dx.toFixed(2)), y: Number(dy.toFixed(2)) });
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        onMouseDown={(e) => {
          handlePointer(e);
        }}
        onMouseMove={(e) => {
          if (e.buttons === 1) handlePointer(e);
        }}
        onMouseUp={() => onCommit()}
        onDoubleClick={() => {
          onChange({ x: 0, y: 0 });
          onCommit();
        }}
        title={`${label} — Click/drag to adjust, double-click to reset`}
        className="relative w-[68px] h-[68px] rounded-full border border-[#990000] cursor-crosshair overflow-hidden bg-[#0a0a0a]"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(15,15,15,0.92) 18%, rgba(15,15,15,0.55) 65%, rgba(15,15,15,0.85) 100%), conic-gradient(from 0deg, #6b1111, #6b4411, #5a6611, #145922, #115266, #1b286b, #541466, #6b1111)',
        }}
      >
        {/* Crosshair */}
        <div className="absolute inset-x-0 top-1/2 h-[1px] bg-white/15 pointer-events-none" />
        <div className="absolute inset-y-0 left-1/2 w-[1px] bg-white/15 pointer-events-none" />
        {/* Center dot */}
        <div className="absolute top-1/2 left-1/2 w-1 h-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/40 pointer-events-none" />
        {/* Control Puck */}
        <div
          className="absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border border-[#ff0000] shadow pointer-events-none"
          style={{
            left: `${50 + offset.x * 42}%`,
            top: `${50 + offset.y * 42}%`,
          }}
        />
      </div>
      <span className="text-[10px] text-white/85 font-medium">{label}</span>
    </div>
  );
};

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
  const [toneCurveOpen, setToneCurveOpen] = useState(true);
  const [hslOpen, setHslOpen] = useState(false);
  const [gradingOpen, setGradingOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [effectsOpen, setEffectsOpen] = useState(false);

  const [toneChannel, setToneChannel] = useState<ToneChannel>('RGB');
  const [hslTab, setHslTab] = useState<HslTab>('Hue');

  // Tone Curve SVG points
  const p0y = 100;
  const p1y = 75 - settings.toneShadows * 0.22;
  const p2y = 50 - settings.toneDarks * 0.16 + settings.toneLights * 0.16;
  const p3y = 25 - settings.toneHighlights * 0.22;
  const p4y = 0;
  const curvePath = `M 0,${p0y} C 20,${p1y} 45,${p2y} 50,50 C 55,${p2y} 80,${p3y} 100,${p4y}`;

  const channelStroke =
    toneChannel === 'RGB'
      ? '#ffffff'
      : toneChannel === 'Red'
        ? '#ff0000'
        : toneChannel === 'Green'
          ? '#22c55e'
          : '#3b82f6';

  const handleHslChange = (
    group: 'hslHue' | 'hslSaturation' | 'hslLuminance',
    color: HslColorKey,
    val: number
  ) => {
    onUpdateSetting(group, {
      ...settings[group],
      [color]: val,
    });
  };

  const renderHslSliders = (
    group: 'hslHue' | 'hslSaturation' | 'hslLuminance',
    groupTitle?: string
  ) => (
    <div className="space-y-0.5">
      {groupTitle && (
        <div className="text-[10px] font-bold uppercase tracking-wider text-white/70 pt-1 pb-0.5">
          {groupTitle}
        </div>
      )}
      {HSL_COLORS.map((c) => (
        <SliderRow
          key={`${group}-${c.key}`}
          label={c.label}
          value={settings[group][c.key]}
          min={-100}
          max={100}
          trackGradient={c.gradient}
          onChange={(v) => handleHslChange(group, c.key, v)}
          onCommit={() => onCommitHistory(`HSL ${c.label}`)}
        />
      ))}
    </div>
  );

  return (
    <aside className="w-[300px] min-w-[300px] h-full bg-[#0d0d0d] border-l border-[#260000] flex flex-col overflow-hidden select-none">
      {/* Histogram */}
      <HistogramPanel settings={settings} exif={exif} photoId={photoId} />

      {/* Tool Strip */}
      <div className="h-8 min-h-[32px] px-3 bg-[#141414] border-b border-[#260000] flex items-center justify-around">
        {TOOLS.map(({ id, label, Icon }) => {
          const isActive = activeTool === id;
          return (
            <button
              key={id}
              type="button"
              title={label}
              onClick={() => onSelectTool(isActive ? 'loupe' : id)}
              className={`w-9 h-6 rounded-[2px] flex items-center justify-center transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#260000] text-[#ff0000] border border-[#ff0000]'
                  : 'text-white/75 hover:text-white hover:bg-[#1a1a1a]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>

      {/* Scrollable Adjustment Panels */}
      <div className="flex-1 overflow-y-auto lr-scroll">
        {/* 1. BASIC PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setBasicOpen(!basicOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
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
            <div className="px-2.5 py-2 space-y-2 bg-[#0d0d0d]">
              {/* Treatment */}
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#260000]/70">
                <span className="text-[11px] text-white">Treatment:</span>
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
                          ? 'bg-[#990000] border-[#ff0000] text-white font-semibold'
                          : 'bg-[#141414] border-[#260000] text-white/75 hover:text-white'
                      }`}
                    >
                      {mode === 'bw' ? 'Black & White' : 'Color'}
                    </button>
                  ))}
                </div>
              </div>

              {/* WB (White Balance) */}
              <div className="space-y-0.5 pb-1.5 border-b border-[#260000]/70">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/75 mb-0.5">
                  WB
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
              <div className="space-y-0.5 pb-1.5 border-b border-[#260000]/70">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/75 mb-0.5">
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
              <div className="space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/75 mb-0.5">
                  Presence
                </div>
                <SliderRow
                  label="Texture"
                  value={settings.texture}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('texture', v)}
                  onCommit={() => onCommitHistory(`Texture ${settings.texture > 0 ? `+${settings.texture}` : settings.texture}`)}
                />
                <SliderRow
                  label="Clarity"
                  value={settings.clarity}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('clarity', v)}
                  onCommit={() => onCommitHistory(`Clarity ${settings.clarity > 0 ? `+${settings.clarity}` : settings.clarity}`)}
                />
                <SliderRow
                  label="Dehaze"
                  value={settings.dehaze}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('dehaze', v)}
                  onCommit={() => onCommitHistory(`Dehaze ${settings.dehaze > 0 ? `+${settings.dehaze}` : settings.dehaze}`)}
                />
                <SliderRow
                  label="Vibrance"
                  value={settings.vibrance}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('vibrance', v)}
                  onCommit={() => onCommitHistory(`Vibrance ${settings.vibrance > 0 ? `+${settings.vibrance}` : settings.vibrance}`)}
                />
                <SliderRow
                  label="Saturation"
                  value={settings.saturation}
                  min={-100}
                  max={100}
                  trackGradient="linear-gradient(to right, #525252 0%, #990000 50%, #e60000 100%)"
                  onChange={(v) => onUpdateSetting('saturation', v)}
                  onCommit={() => onCommitHistory(`Saturation ${settings.saturation > 0 ? `+${settings.saturation}` : settings.saturation}`)}
                />
              </div>
            </div>
          )}
        </section>

        {/* 2. TONE CURVE PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setToneCurveOpen(!toneCurveOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {toneCurveOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#e60000]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#a3a3a3]" />
              )}
              Tone Curve
            </span>
            <span className="text-[10px] font-normal text-white/65">{toneChannel}</span>
          </button>

          {toneCurveOpen && (
            <div className="p-2.5 space-y-2 bg-[#0d0d0d]">
              {/* Channel Icons */}
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] text-white/70 uppercase">Channel</span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'RGB', color: '#ffffff', label: 'RGB' },
                      { id: 'Red', color: '#e60000', label: 'R' },
                      { id: 'Green', color: '#22c55e', label: 'G' },
                      { id: 'Blue', color: '#3b82f6', label: 'B' },
                    ] as const
                  ).map((ch) => {
                    const active = toneChannel === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setToneChannel(ch.id)}
                        title={`${ch.id} Channel`}
                        className={`px-1.5 py-0.5 rounded-[2px] text-[9px] font-bold flex items-center gap-1 border cursor-pointer ${
                          active
                            ? 'bg-[#260000] border-[#e60000] text-white'
                            : 'bg-[#141414] border-[#260000] text-white/65 hover:text-white'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full inline-block"
                          style={{ backgroundColor: ch.color }}
                        />
                        <span>{ch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Square Grid Box */}
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ny = Math.round((0.5 - (e.clientY - rect.top) / rect.height) * 140);
                  const nx = (e.clientX - rect.left) / rect.width;
                  if (nx < 0.33) onUpdateSetting('toneShadows', Math.max(-100, Math.min(100, ny)));
                  else if (nx < 0.66) onUpdateSetting('toneLights', Math.max(-100, Math.min(100, ny)));
                  else onUpdateSetting('toneHighlights', Math.max(-100, Math.min(100, ny)));
                  onCommitHistory('Tone Curve');
                }}
                className="w-[180px] h-[180px] mx-auto bg-black border border-[#260000] relative cursor-crosshair"
              >
                <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                  {/* Thin Red / Gray Grid Lines */}
                  <line x1="25" y1="0" x2="25" y2="100" stroke="#262626" strokeWidth="0.6" />
                  <line x1="50" y1="0" x2="50" y2="100" stroke="#3d0000" strokeWidth="0.7" />
                  <line x1="75" y1="0" x2="75" y2="100" stroke="#262626" strokeWidth="0.6" />
                  <line x1="0" y1="25" x2="100" y2="25" stroke="#262626" strokeWidth="0.6" />
                  <line x1="0" y1="50" x2="100" y2="50" stroke="#3d0000" strokeWidth="0.7" />
                  <line x1="0" y1="75" x2="100" y2="75" stroke="#262626" strokeWidth="0.6" />
                  {/* Diagonal reference */}
                  <line x1="0" y1="100" x2="100" y2="0" stroke="#333333" strokeWidth="0.7" strokeDasharray="2 2" />
                  {/* Active White / Channel Curve */}
                  <path d={curvePath} fill="none" stroke={channelStroke} strokeWidth="1.6" />
                  {/* Interactive Control Dots */}
                  <circle cx="25" cy={p1y} r="2.2" fill="#ffffff" stroke="#e60000" strokeWidth="0.8" />
                  <circle cx="50" cy="50" r="2.2" fill="#ffffff" stroke="#e60000" strokeWidth="0.8" />
                  <circle cx="75" cy={p3y} r="2.2" fill="#ffffff" stroke="#e60000" strokeWidth="0.8" />
                </svg>
              </div>

              <div className="space-y-0.5 pt-1">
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
            </div>
          )}
        </section>

        {/* 3. HSL / COLOR PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setHslOpen(!hslOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {hslOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#e60000]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#a3a3a3]" />
              )}
              HSL / Color
            </span>
          </button>

          {hslOpen && (
            <div className="p-2.5 space-y-2 bg-[#0d0d0d]">
              {/* Tabs: Hue | Saturation | Luminance | All */}
              <div className="grid grid-cols-4 gap-1 bg-[#141414] p-0.5 rounded-[2px] border border-[#260000]">
                {(['Hue', 'Saturation', 'Luminance', 'All'] as const).map((tab) => {
                  const active = hslTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setHslTab(tab)}
                      className={`py-0.5 text-[9px] font-semibold uppercase tracking-tight rounded-[1px] cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#990000] text-white'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {tab === 'Saturation' ? 'Sat' : tab === 'Luminance' ? 'Lum' : tab}
                    </button>
                  );
                })}
              </div>

              {hslTab === 'Hue' && renderHslSliders('hslHue')}
              {hslTab === 'Saturation' && renderHslSliders('hslSaturation')}
              {hslTab === 'Luminance' && renderHslSliders('hslLuminance')}
              {hslTab === 'All' && (
                <div className="space-y-2">
                  {renderHslSliders('hslHue', 'Hue')}
                  {renderHslSliders('hslSaturation', 'Saturation')}
                  {renderHslSliders('hslLuminance', 'Luminance')}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 4. COLOR GRADING PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setGradingOpen(!gradingOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {gradingOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#e60000]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#a3a3a3]" />
              )}
              Color Grading
            </span>
          </button>

          {gradingOpen && (
            <div className="p-2.5 bg-[#0d0d0d] flex items-center justify-around gap-1">
              <ColorGradingWheel
                label="Shadows"
                offset={settings.gradingShadows}
                onChange={(v) => onUpdateSetting('gradingShadows', v)}
                onCommit={() => onCommitHistory('Grading Shadows')}
              />
              <ColorGradingWheel
                label="Midtones"
                offset={settings.gradingMidtones}
                onChange={(v) => onUpdateSetting('gradingMidtones', v)}
                onCommit={() => onCommitHistory('Grading Midtones')}
              />
              <ColorGradingWheel
                label="Highlights"
                offset={settings.gradingHighlights}
                onChange={(v) => onUpdateSetting('gradingHighlights', v)}
                onCommit={() => onCommitHistory('Grading Highlights')}
              />
            </div>
          )}
        </section>

        {/* 5. DETAIL PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setDetailOpen(!detailOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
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
            <div className="p-2.5 space-y-2 bg-[#0d0d0d]">
              <div className="space-y-0.5 pb-1.5 border-b border-[#260000]/70">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                  Sharpening
                </div>
                <SliderRow
                  label="Amount"
                  value={settings.sharpening}
                  min={0}
                  max={150}
                  defaultValue={0}
                  formatValue={(v) => `${v}`}
                  onChange={(v) => onUpdateSetting('sharpening', v)}
                  onCommit={() => onCommitHistory('Sharpening Amount')}
                />
                <SliderRow
                  label="Radius"
                  value={settings.sharpeningRadius}
                  min={0}
                  max={3}
                  step={0.1}
                  defaultValue={0}
                  formatValue={(v) => v.toFixed(1)}
                  onChange={(v) => onUpdateSetting('sharpeningRadius', v)}
                  onCommit={() => onCommitHistory('Sharpening Radius')}
                />
              </div>
              <div className="space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                  Noise Reduction
                </div>
                <SliderRow
                  label="Luminance"
                  value={settings.noiseReduction}
                  min={0}
                  max={100}
                  defaultValue={0}
                  formatValue={(v) => `${v}`}
                  onChange={(v) => onUpdateSetting('noiseReduction', v)}
                  onCommit={() => onCommitHistory('NR Luminance')}
                />
                <SliderRow
                  label="Color"
                  value={settings.noiseReductionColor}
                  min={0}
                  max={100}
                  defaultValue={0}
                  formatValue={(v) => `${v}`}
                  onChange={(v) => onUpdateSetting('noiseReductionColor', v)}
                  onCommit={() => onCommitHistory('NR Color')}
                />
              </div>
            </div>
          )}
        </section>

        {/* 6. EFFECTS PANEL */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setEffectsOpen(!effectsOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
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
            <div className="p-2.5 space-y-2 bg-[#0d0d0d]">
              <div className="space-y-0.5 pb-1.5 border-b border-[#260000]/70">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                  Post-Crop Vignetting
                </div>
                <SliderRow
                  label="Amount"
                  value={settings.vignette}
                  min={-100}
                  max={100}
                  onChange={(v) => onUpdateSetting('vignette', v)}
                  onCommit={() => onCommitHistory('Vignette Amount')}
                />
                <SliderRow
                  label="Midpoint"
                  value={settings.vignetteMidpoint}
                  min={0}
                  max={100}
                  defaultValue={0}
                  formatValue={(v) => `${v}`}
                  onChange={(v) => onUpdateSetting('vignetteMidpoint', v)}
                  onCommit={() => onCommitHistory('Vignette Midpoint')}
                />
                <SliderRow
                  label="Feather"
                  value={settings.vignetteFeather}
                  min={0}
                  max={100}
                  defaultValue={0}
                  formatValue={(v) => `${v}`}
                  onChange={(v) => onUpdateSetting('vignetteFeather', v)}
                  onCommit={() => onCommitHistory('Vignette Feather')}
                />
              </div>

              <div className="space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/75">
                  Grain
                </div>
                <SliderRow
                  label="Amount"
                  value={settings.grain}
                  min={0}
                  max={100}
                  defaultValue={0}
                  formatValue={(v) => `${v}`}
                  onChange={(v) => onUpdateSetting('grain', v)}
                  onCommit={() => onCommitHistory('Grain Amount')}
                />
                <SliderRow
                  label="Size"
                  value={settings.grainSize}
                  min={0}
                  max={100}
                  defaultValue={0}
                  formatValue={(v) => `${v}`}
                  onChange={(v) => onUpdateSetting('grainSize', v)}
                  onCommit={() => onCommitHistory('Grain Size')}
                />
                <SliderRow
                  label="Roughness"
                  value={settings.grainRoughness}
                  min={0}
                  max={100}
                  defaultValue={0}
                  formatValue={(v) => `${v}`}
                  onChange={(v) => onUpdateSetting('grainRoughness', v)}
                  onCommit={() => onCommitHistory('Grain Roughness')}
                />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="h-9 min-h-[36px] px-2.5 bg-[#141414] border-t border-[#260000] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onCopyPrevious}
          className="flex-1 h-6 bg-[#0d0d0d] hover:bg-[#1f0505] border border-[#260000] hover:border-[#990000] rounded-[2px] text-[11px] text-white/80 hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Copy className="w-3 h-3" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          onClick={onResetAll}
          className="flex-1 h-6 bg-[#990000] hover:bg-[#e60000] border border-[#e60000] rounded-[2px] text-[11px] text-white font-semibold uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>
    </aside>
  );
};
