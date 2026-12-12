import React, { useRef, useState } from 'react';
import { Plus, X, Copy, ClipboardPaste, Check } from 'lucide-react';
import type { HistoryEntry, PhotoItem, PresetItem, SnapshotEntry } from '../types/lightroom';
import { PRESETS, computeCssFilter } from '../utils/samplePhotos';

interface LeftSidebarProps {
  photo: PhotoItem;
  zoomMode: 'fit' | 'fill' | '1:1' | '1:2';
  zoomPercent: number;
  panOffset: { x: number; y: number };
  onPanOffsetChange: (offset: { x: number; y: number }) => void;
  onZoomModeChange: (mode: 'fit' | 'fill' | '1:1' | '1:2') => void;
  onApplyPreset: (preset: PresetItem) => void;
  onRestoreHistory: (entry: HistoryEntry) => void;
  activeHistoryId: string;
  onCreateSnapshot: () => void;
  onRestoreSnapshot: (snapshot: SnapshotEntry) => void;
  onDeleteSnapshot: (snapshotId: string) => void;
  onCopySettings: () => void;
  onPasteSettings: () => void;
  hasCopiedSettings: boolean;
}

const PRESET_CATEGORIES: PresetItem['category'][] = [
  'Red & Black Cinematic',
  'B&W Punch',
  'Vintage',
  'Portraits',
];

const AccordionTriangle: React.FC<{ open: boolean; size?: 'sm' | 'md' }> = ({
  open,
  size = 'md',
}) => (
  <svg
    viewBox="0 0 10 10"
    className={`${size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5'} text-[#e60000] shrink-0 transition-transform duration-150 ${
      open ? 'rotate-90' : 'rotate-0'
    }`}
    fill="currentColor"
    aria-hidden="true"
  >
    <polygon points="2,1 9,5 2,9" />
  </svg>
);

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  photo,
  zoomMode,
  zoomPercent,
  panOffset,
  onPanOffsetChange,
  onZoomModeChange,
  onApplyPreset,
  onRestoreHistory,
  activeHistoryId,
  onCreateSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onCopySettings,
  onPasteSettings,
  hasCopiedSettings,
}) => {
  const [navOpen, setNavOpen] = useState(true);
  const [presetsOpen, setPresetsOpen] = useState(true);
  const [snapshotsOpen, setSnapshotsOpen] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(true);
  const [justCopied, setJustCopied] = useState(false);
  const [navDragging, setNavDragging] = useState(false);
  const navBoxRef = useRef<HTMLDivElement | null>(null);

  const updatePanFromNavigator = (clientX: number, clientY: number) => {
    if (zoomPercent <= 100 || !navBoxRef.current) return;
    const rect = navBoxRef.current.getBoundingClientRect();
    const relX = (clientX - rect.left) / rect.width - 0.5;
    const relY = (clientY - rect.top) / rect.height - 0.5;
    const maxPan = (zoomPercent - 100) * 3.2;
    onPanOffsetChange({
      x: Math.max(-maxPan, Math.min(maxPan, -relX * maxPan * 2)),
      y: Math.max(-maxPan, Math.min(maxPan, -relY * maxPan * 2)),
    });
  };

  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    'Red & Black Cinematic': true,
    'B&W Punch': true,
    Vintage: false,
    Portraits: false,
  });

  const toggleCategory = (cat: string) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleCopyClick = () => {
    onCopySettings();
    setJustCopied(true);
    setTimeout(() => setJustCopied(false), 1200);
  };

  const filterCss = computeCssFilter(photo.settings);

  return (
    <aside className="w-[260px] min-w-[260px] h-full bg-[#0d0d0d] border-r border-[#260000] flex flex-col overflow-hidden select-none text-white">
      <div className="flex-1 overflow-y-auto lr-scroll">
        {/* 1. NAVIGATOR */}
        <section className="border-b border-[#260000]">
          <div className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between">
            <button
              type="button"
              onClick={() => setNavOpen(!navOpen)}
              className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-white cursor-pointer"
            >
              <AccordionTriangle open={navOpen} />
              <span>Navigator</span>
            </button>

            {/* FIT | FILL | 1:1 in Header */}
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide">
              {(['fit', 'fill', '1:1'] as const).map((mode) => {
                const active = zoomMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onZoomModeChange(mode)}
                    className={`px-1.5 py-0.5 rounded-[2px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#e60000] text-white'
                        : 'text-white/75 hover:text-white hover:bg-[#330000]'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>

          {navOpen && (
            <div className="p-2 bg-[#0d0d0d]">
              <div
                ref={navBoxRef}
                onMouseDown={(e) => {
                  if (zoomPercent <= 100) return;
                  e.preventDefault();
                  setNavDragging(true);
                  updatePanFromNavigator(e.clientX, e.clientY);
                }}
                onMouseMove={(e) => {
                  if (navDragging) updatePanFromNavigator(e.clientX, e.clientY);
                }}
                onMouseUp={() => setNavDragging(false)}
                onMouseLeave={() => setNavDragging(false)}
                className={`relative w-full h-[132px] bg-black border border-[#260000] flex items-center justify-center overflow-hidden ${
                  zoomPercent > 100 ? 'cursor-crosshair' : ''
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  draggable={false}
                  className="max-w-full max-h-full object-contain transition-[filter] duration-75"
                  style={{
                    filter: filterCss,
                    transform: `rotate(${photo.settings.rotation}deg)`,
                  }}
                />
                {zoomPercent > 100 && (
                  <div
                    className={`absolute border border-[#ff0000] bg-[#e60000]/15 pointer-events-none ${
                      navDragging ? '' : 'transition-all duration-75'
                    }`}
                    style={{
                      width: `${Math.max(24, Math.min(92, (100 / zoomPercent) * 100))}%`,
                      height: `${Math.max(24, Math.min(92, (100 / zoomPercent) * 100))}%`,
                      left: '50%',
                      top: '50%',
                      transform: `translate(calc(-50% - ${panOffset.x * 0.14}px), calc(-50% - ${panOffset.y * 0.14}px))`,
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </section>

        {/* 2. PRESETS */}
        <section className="border-b border-[#260000]">
          <button
            type="button"
            onClick={() => setPresetsOpen(!presetsOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <AccordionTriangle open={presetsOpen} />
              <span>Presets</span>
            </span>
            <span className="text-[10px] font-normal text-white/70">
              {PRESETS.length}
            </span>
          </button>

          {presetsOpen && (
            <div className="py-1 bg-[#0d0d0d]">
              {PRESET_CATEGORIES.map((category) => {
                const items = PRESETS.filter((p) => p.category === category);
                const isCatOpen = openCategories[category];
                return (
                  <div key={category} className="mb-0.5">
                    <button
                      type="button"
                      onClick={() => toggleCategory(category)}
                      className="w-full px-2.5 py-1 flex items-center gap-1.5 text-[11px] font-semibold text-white hover:bg-[#1a0505] cursor-pointer"
                    >
                      <AccordionTriangle open={isCatOpen} size="sm" />
                      <span className="truncate">{category}</span>
                    </button>
                    {isCatOpen && (
                      <div className="pl-5 pr-1.5 space-y-[1px]">
                        {items.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onApplyPreset(preset)}
                            className="w-full text-left px-2 py-1 text-[11px] text-white hover:bg-[#330000] rounded-[2px] flex items-center justify-between transition-colors cursor-pointer group"
                          >
                            <span className="truncate">{preset.name}</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e60000] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. SNAPSHOTS */}
        <section className="border-b border-[#260000]">
          <div className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSnapshotsOpen(!snapshotsOpen)}
              className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-white cursor-pointer"
            >
              <AccordionTriangle open={snapshotsOpen} />
              <span>Snapshots</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!snapshotsOpen) setSnapshotsOpen(true);
                onCreateSnapshot();
              }}
              title="Save Current Edit State as Snapshot"
              className="w-5 h-5 flex items-center justify-center rounded-[2px] text-white hover:bg-[#330000] hover:text-[#e60000] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {snapshotsOpen && (
            <div className="py-1 px-1.5 bg-[#0d0d0d]">
              {photo.snapshots.length === 0 ? (
                <div className="px-2 py-1.5 text-[10px] text-white/50 italic">
                  Click + to save current state
                </div>
              ) : (
                <div className="space-y-[1px]">
                  {photo.snapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="group flex items-center justify-between px-2 py-1 text-[11px] text-white hover:bg-[#330000] rounded-[2px] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onRestoreSnapshot(snap)}
                        className="flex-1 text-left truncate cursor-pointer"
                      >
                        {snap.name}
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-mono text-white/60">
                          {snap.timestamp}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteSnapshot(snap.id)}
                          title="Delete Snapshot"
                          className="opacity-0 group-hover:opacity-100 text-white/70 hover:text-[#e60000] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 4. HISTORY */}
        <section>
          <button
            type="button"
            onClick={() => setHistoryOpen(!historyOpen)}
            className="w-full h-7 px-2.5 bg-[#141414] flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-white hover:bg-[#1a0505] cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <AccordionTriangle open={historyOpen} />
              <span>History</span>
            </span>
            <span className="text-[10px] font-normal text-white/70">
              {photo.history.length}
            </span>
          </button>

          {historyOpen && (
            <div className="py-1 px-1.5 space-y-[1px] bg-[#0d0d0d]">
              {[...photo.history].reverse().map((entry) => {
                const isActive = entry.id === activeHistoryId;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onRestoreHistory(entry)}
                    className={`w-full px-2 py-1 text-[11px] text-white rounded-[2px] flex items-center justify-between transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#330000] border border-[#e60000]'
                        : 'hover:bg-[#330000]/70 border border-transparent'
                    }`}
                  >
                    <span className="truncate pr-2">{entry.label}</span>
                    <span className="text-[10px] text-white/60 shrink-0 font-mono">
                      {entry.timestamp}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bottom of Left Panel: Copy & Paste Buttons */}
      <div className="h-9 min-h-[36px] px-2.5 bg-[#141414] border-t border-[#260000] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={handleCopyClick}
          className="flex-1 h-6 bg-[#0d0d0d] hover:bg-[#330000] border border-[#260000] hover:border-[#e60000] rounded-[2px] text-[11px] font-semibold uppercase tracking-wide text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          {justCopied ? (
            <>
              <Check className="w-3 h-3 text-[#e60000]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 text-[#e60000]" />
              <span>Copy</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onPasteSettings}
          disabled={!hasCopiedSettings}
          className={`flex-1 h-6 rounded-[2px] text-[11px] font-semibold uppercase tracking-wide flex items-center justify-center gap-1.5 border transition-colors ${
            hasCopiedSettings
              ? 'bg-[#990000] hover:bg-[#e60000] border-[#e60000] text-white cursor-pointer'
              : 'bg-[#0d0d0d] border-[#260000] text-white/35 cursor-not-allowed'
          }`}
        >
          <ClipboardPaste className="w-3 h-3" />
          <span>Paste</span>
        </button>
      </div>
    </aside>
  );
};
