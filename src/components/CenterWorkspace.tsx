import React, { useRef, useState } from 'react';
import {
  Maximize2,
  Columns2,
  Star,
  RotateCcw,
  RotateCw,
  X,
  UploadCloud,
  Info,
} from 'lucide-react';
import type { ColorLabel, DevelopTool, PhotoItem } from '../types/lightroom';
import { computeCssFilter } from '../utils/samplePhotos';

interface CenterWorkspaceProps {
  photo: PhotoItem | null;
  zoomPercent: number;
  onZoomPercentChange: (pct: number) => void;
  panOffset: { x: number; y: number };
  onPanOffsetChange: (offset: { x: number; y: number }) => void;
  compareMode: boolean;
  onToggleCompare: () => void;
  onSetCompareMode: (val: boolean) => void;
  activeTool: DevelopTool;
  onRate: (rating: number) => void;
  onRejectDelete: () => void;
  onColorLabel: (label: ColorLabel) => void;
  onRotate: (delta: number) => void;
  onImportClick: () => void;
  onDropFiles: (files: FileList) => void;
}

const COLOR_BOXES: { id: ColorLabel; hex: string; title: string }[] = [
  { id: 'red', hex: '#ff0000', title: 'Red Label' },
  { id: 'yellow', hex: '#eab308', title: 'Yellow Label' },
  { id: 'green', hex: '#22c55e', title: 'Green Label' },
];

export const CenterWorkspace: React.FC<CenterWorkspaceProps> = ({
  photo,
  zoomPercent,
  onZoomPercentChange,
  panOffset,
  onPanOffsetChange,
  compareMode,
  onToggleCompare,
  onSetCompareMode,
  activeTool,
  onRate,
  onRejectDelete,
  onColorLabel,
  onRotate,
  onImportClick,
  onDropFiles,
}) => {
  const [showInfo, setShowInfo] = useState(true);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number; moved: boolean } | null>(null);
  const loupeWrapRef = useRef<HTMLDivElement | null>(null);

  const handleImageMouseDown = (e: React.MouseEvent) => {
    if (!photo || compareMode) return;
    e.preventDefault();
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: panOffset.x,
      origY: panOffset.y,
      moved: false,
    };
    if (zoomPercent > 100) {
      setIsPanning(true);
    }
  };

  const handleImageMouseMove = (e: React.MouseEvent) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 4) {
      dragStartRef.current.moved = true;
    }
    if (zoomPercent > 100 && dragStartRef.current.moved) {
      const wrap = loupeWrapRef.current;
      const scale = zoomPercent / 100;
      const maxPanX = wrap ? Math.max(90, (wrap.clientWidth * (scale - 1)) / 2) : (zoomPercent - 100) * 3;
      const maxPanY = wrap ? Math.max(90, (wrap.clientHeight * (scale - 1)) / 2) : (zoomPercent - 100) * 3;
      const nextX = Math.max(-maxPanX, Math.min(maxPanX, dragStartRef.current.origX + dx));
      const nextY = Math.max(-maxPanY, Math.min(maxPanY, dragStartRef.current.origY + dy));
      onPanOffsetChange({ x: nextX, y: nextY });
    }
  };

  const handleImageMouseUp = () => {
    if (!dragStartRef.current) return;
    const wasClick = !dragStartRef.current.moved;
    dragStartRef.current = null;
    setIsPanning(false);
    if (wasClick) {
      if (zoomPercent <= 100) {
        onZoomPercentChange(150);
      } else {
        onZoomPercentChange(100);
        onPanOffsetChange({ x: 0, y: 0 });
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onDropFiles(e.dataTransfer.files);
    }
  };

  const zoomScale = zoomPercent / 100;
  const filterCss = photo ? computeCssFilter(photo.settings) : 'none';
  const vignetteStrength = photo?.settings.vignette ?? 0;
  const vignetteInner = Math.max(15, Math.min(70, 42 + ((photo?.settings.vignetteMidpoint ?? 0) - 50) * 0.25));
  const grainAmount = photo?.settings.grain ?? 0;
  const grainSizePx = Math.max(2, 2 + Math.round((photo?.settings.grainSize ?? 0) / 25));

  const gradingMid = photo?.settings.gradingMidtones;
  const hasGrading = gradingMid && (Math.abs(gradingMid.x) > 0.05 || Math.abs(gradingMid.y) > 0.05);
  const gradingAngle = gradingMid ? Math.round((Math.atan2(gradingMid.y, gradingMid.x) * 180) / Math.PI + 90) : 0;
  const gradingMag = gradingMid ? Math.min(1, Math.hypot(gradingMid.x, gradingMid.y)) : 0;

  return (
    <main
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="flex-1 min-w-0 h-full bg-black flex flex-col overflow-hidden relative"
    >
      {/* Main Photo Canvas */}
      <div className="flex-1 min-h-0 w-full bg-black relative flex items-center justify-center overflow-hidden p-4">
        {/* Drag-over highlight when a photo is already loaded */}
        {isDraggingOver && photo && (
          <div className="absolute inset-3 z-30 border-2 border-dashed border-[#ff0000] bg-[#1a0000]/80 flex flex-col items-center justify-center gap-2 pointer-events-none rounded-[4px]">
            <UploadCloud className="w-10 h-10 text-[#ff0000]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-white">
              Drop Photos to Import
            </span>
          </div>
        )}

        {!photo ? (
          /* Empty State: Red & Black Drag-and-Drop Zone */
          <button
            type="button"
            onClick={onImportClick}
            className={`w-full max-w-lg h-64 bg-[#0d0d0d] border-2 border-dashed rounded-[4px] flex flex-col items-center justify-center gap-3 px-6 text-center transition-colors cursor-pointer ${
              isDraggingOver
                ? 'border-[#ff0000] bg-[#260000]/60 shadow-[0_0_24px_rgba(255,0,0,0.25)]'
                : 'border-[#990000] hover:border-[#ff0000] hover:bg-[#140505]'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-[#1a0000] border border-[#e60000] flex items-center justify-center">
              <UploadCloud className="w-6 h-6 text-[#ff0000]" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-white tracking-wide">
                Drag &amp; Drop Photos Here or Click to Import
              </p>
              <p className="text-[11px] text-[#a3a3a3]">
                (Supports JPG, PNG, WEBP)
              </p>
            </div>
          </button>
        ) : (
          <>
            {/* Top-left Info Overlay */}
            {showInfo && (
              <div className="absolute top-3 left-3 z-10 bg-black/75 border border-[#260000] px-2.5 py-1 rounded-[2px] text-[10px] text-[#a3a3a3] pointer-events-none">
                <div className="text-white font-medium">{photo.filename}</div>
                <div>
                  {photo.exif.dimensions} · {photo.exif.camera}
                </div>
              </div>
            )}

            {/* Active Tool Badge */}
            {activeTool !== 'loupe' && (
              <div className="absolute top-3 right-3 z-10 bg-[#260000]/90 border border-[#e60000] px-2 py-0.5 rounded-[2px] text-[10px] uppercase tracking-wider text-white">
                Tool: {activeTool}
              </div>
            )}

            {compareMode ? (
              /* Side-by-Side Before / After Split View */
              <div className="w-full h-full flex items-center justify-center gap-3">
                <div className="relative flex-1 h-full flex items-center justify-center overflow-hidden border border-[#260000] bg-black">
                  <span className="absolute top-2 left-2 z-10 px-1.5 py-0.5 text-[10px] bg-black/80 border border-[#260000] text-[#a3a3a3]">
                    Before
                  </span>
                  <img
                    src={photo.src}
                    alt={`${photo.title} Before`}
                    draggable={false}
                    className="max-w-full max-h-full object-contain"
                    style={{
                      transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale}) rotate(${photo.settings.rotation}deg)`,
                    }}
                  />
                </div>
                <div className="relative flex-1 h-full flex items-center justify-center overflow-hidden border border-[#ff0000] bg-black">
                  <span className="absolute top-2 left-2 z-10 px-1.5 py-0.5 text-[10px] bg-[#260000] border border-[#ff0000] text-white">
                    After
                  </span>
                  <img
                    src={photo.src}
                    alt={`${photo.title} After`}
                    draggable={false}
                    className="max-w-full max-h-full object-contain transition-[filter] duration-75"
                    style={{
                      filter: filterCss,
                      transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale}) rotate(${photo.settings.rotation}deg)`,
                    }}
                  />
                  {hasGrading && (
                    <div
                      className="absolute inset-0 pointer-events-none mix-blend-color"
                      style={{
                        backgroundColor: `hsla(${gradingAngle}, 75%, 50%, ${(gradingMag * 0.28).toFixed(2)})`,
                      }}
                    />
                  )}
                  {vignetteStrength !== 0 && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          vignetteStrength < 0
                            ? `radial-gradient(circle, transparent ${vignetteInner}%, rgba(0,0,0,${Math.min(0.88, Math.abs(vignetteStrength) / 105)}) 100%)`
                            : `radial-gradient(circle, transparent ${vignetteInner}%, rgba(255,255,255,${Math.min(0.6, vignetteStrength / 140)}) 100%)`,
                      }}
                    />
                  )}
                  {grainAmount > 0 && (
                    <div
                      className="absolute inset-0 pointer-events-none mix-blend-overlay"
                      style={{
                        opacity: grainAmount / 170,
                        backgroundImage:
                          'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.45) 1px, transparent 0)',
                        backgroundSize: `${grainSizePx}px ${grainSizePx}px`,
                        backgroundPosition: `0 0, ${grainSizePx / 2}px ${grainSizePx / 2}px`,
                      }}
                    />
                  )}
                </div>
              </div>
            ) : (
              /* Centered Single Loupe View (Click to Zoom 1:1, Drag to Pan) */
              <div
                ref={loupeWrapRef}
                onMouseDown={handleImageMouseDown}
                onMouseMove={handleImageMouseMove}
                onMouseUp={handleImageMouseUp}
                onMouseLeave={handleImageMouseUp}
                className={`relative max-w-full max-h-full flex items-center justify-center overflow-hidden ${
                  zoomPercent > 100
                    ? isPanning
                      ? 'cursor-grabbing'
                      : 'cursor-grab'
                    : 'cursor-zoom-in'
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  draggable={false}
                  className={`max-w-full max-h-[calc(100vh-215px)] object-contain ${
                    isPanning ? '' : 'transition-transform duration-75'
                  }`}
                  style={{
                    filter: filterCss,
                    transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale}) rotate(${photo.settings.rotation}deg)`,
                  }}
                />

                {/* Color Grading Overlay */}
                {hasGrading && (
                  <div
                    className="absolute inset-0 pointer-events-none mix-blend-color"
                    style={{
                      backgroundColor: `hsla(${gradingAngle}, 75%, 50%, ${(gradingMag * 0.28).toFixed(2)})`,
                    }}
                  />
                )}

                {/* Vignette Overlay */}
                {vignetteStrength !== 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        vignetteStrength < 0
                          ? `radial-gradient(circle, transparent ${vignetteInner}%, rgba(0,0,0,${Math.min(0.88, Math.abs(vignetteStrength) / 105)}) 100%)`
                          : `radial-gradient(circle, transparent ${vignetteInner}%, rgba(255,255,255,${Math.min(0.6, vignetteStrength / 140)}) 100%)`,
                    }}
                  />
                )}

                {/* Subtle Film Grain Overlay */}
                {grainAmount > 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none mix-blend-overlay"
                    style={{
                      opacity: grainAmount / 170,
                      backgroundImage:
                        'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.45) 1px, transparent 0)',
                      backgroundSize: `${grainSizePx}px ${grainSizePx}px`,
                      backgroundPosition: `0 0, ${grainSizePx / 2}px ${grainSizePx / 2}px`,
                    }}
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Loupe Toolbar (just below the image canvas) */}
      <div className="h-[34px] min-h-[34px] w-full bg-[#0d0d0d] border-t border-[#260000] px-3 flex items-center justify-between text-[11px] select-none">
        {/* Left: View Modes & Info */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!photo}
            onClick={() => onSetCompareMode(false)}
            title="Loupe View"
            className={`p-1 rounded-[2px] border transition-colors cursor-pointer disabled:opacity-40 ${
              !compareMode
                ? 'bg-[#260000] border-[#e60000] text-white'
                : 'bg-[#141414] border-[#260000] text-[#a3a3a3] hover:text-white'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!photo}
            onClick={onToggleCompare}
            title="Before / After Split View (\)"
            className={`px-1.5 py-1 rounded-[2px] border transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-40 ${
              compareMode
                ? 'bg-[#260000] border-[#e60000] text-white'
                : 'bg-[#141414] border-[#260000] text-[#a3a3a3] hover:text-white'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold">Y|Y</span>
          </button>

          <div className="w-[1px] h-4 bg-[#260000] mx-1" />

          <button
            type="button"
            disabled={!photo}
            onClick={() => setShowInfo(!showInfo)}
            title="Toggle Info Overlay"
            className={`p-1 rounded-[2px] border transition-colors cursor-pointer disabled:opacity-40 ${
              showInfo
                ? 'text-white border-[#990000] bg-[#141414]'
                : 'text-[#a3a3a3] border-transparent hover:text-white'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Center: Delete/Reject (X), 5-Star Rating, Color Label Boxes */}
        <div className="flex items-center gap-3">
          {/* Delete / Reject (X) */}
          <button
            type="button"
            disabled={!photo}
            onClick={onRejectDelete}
            title="Reject / Remove Photo (X)"
            className="p-1 rounded-[2px] border border-[#260000] bg-[#141414] hover:bg-[#330000] hover:border-[#ff0000] text-[#a3a3a3] hover:text-[#ff0000] transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* 1 to 5 White/Red Stars */}
          <div className="flex items-center gap-0.5" title="Star Rating (1-5)">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                disabled={!photo}
                onClick={() => onRate(photo?.rating === star ? 0 : star)}
                className="p-0.5 cursor-pointer disabled:opacity-40"
              >
                <Star
                  className={`w-3.5 h-3.5 transition-colors ${
                    photo && star <= photo.rating
                      ? 'fill-[#e60000] text-[#e60000]'
                      : 'text-white/40 hover:text-white'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Red / Yellow / Green Color Label Boxes */}
          <div className="flex items-center gap-1.5">
            {COLOR_BOXES.map((box) => {
              const active = photo?.colorLabel === box.id;
              return (
                <button
                  key={box.id}
                  type="button"
                  disabled={!photo}
                  title={box.title}
                  onClick={() => onColorLabel(active ? 'none' : box.id)}
                  className={`w-3 h-3 rounded-[2px] cursor-pointer transition-transform disabled:opacity-40 ${
                    active
                      ? 'ring-1 ring-white scale-115'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: box.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Right: Rotate Left/Right & Zoom Slider */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              disabled={!photo}
              onClick={() => onRotate(-90)}
              title="Rotate Left"
              className="p-1 text-[#a3a3a3] hover:text-white cursor-pointer disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!photo}
              onClick={() => onRotate(90)}
              title="Rotate Right"
              className="p-1 text-[#a3a3a3] hover:text-white cursor-pointer disabled:opacity-40"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="w-[1px] h-4 bg-[#260000]" />

          {/* Zoom Slider */}
          <div className="flex items-center gap-2 w-28">
            <input
              type="range"
              min={50}
              max={250}
              step={5}
              disabled={!photo}
              value={zoomPercent}
              onChange={(e) => onZoomPercentChange(Number(e.target.value))}
              aria-label="Zoom"
              className="lr-slider flex-1"
              style={{
                background: `linear-gradient(to right, #e60000 0%, #e60000 ${((zoomPercent - 50) / 200) * 100}%, #262626 ${((zoomPercent - 50) / 200) * 100}%, #262626 100%)`,
                height: '2px',
              }}
            />
            <span className="text-[10px] font-mono text-white w-8 text-right tabular-nums">
              {zoomPercent}%
            </span>
          </div>
        </div>
      </div>
    </main>
  );
};
