import React, { useEffect, useState } from 'react';
import { X, Download, Check, AlertCircle } from 'lucide-react';
import type { PhotoItem } from '../types/lightroom';
import { computeCssFilter } from '../utils/samplePhotos';

interface ExportModalProps {
  photo: PhotoItem;
  onClose: () => void;
}

type ExportFormat = 'image/jpeg' | 'image/png' | 'image/webp';

const FORMAT_OPTIONS: { value: ExportFormat; label: string; ext: string }[] = [
  { value: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { value: 'image/png', label: 'PNG', ext: 'png' },
  { value: 'image/webp', label: 'WEBP', ext: 'webp' },
];

export const ExportModal: React.FC<ExportModalProps> = ({ photo, onClose }) => {
  const [fileName, setFileName] = useState(`${photo.title}-edited`);
  const [format, setFormat] = useState<ExportFormat>('image/jpeg');
  const [quality, setQuality] = useState<number>(92);
  const [status, setStatus] = useState<'idle' | 'exporting' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const selectedFmt = FORMAT_OPTIONS.find((f) => f.value === format) ?? FORMAT_OPTIONS[0];

  const handleExport = () => {
    setStatus('exporting');
    setErrorMsg('');

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const rot = photo.settings.rotation % 360;
        const swapDims = rot === 90 || rot === 270;
        const canvas = document.createElement('canvas');
        canvas.width = swapDims ? img.height : img.width;
        canvas.height = swapDims ? img.width : img.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setStatus('error');
          setErrorMsg('Canvas 2D context unavailable.');
          return;
        }

        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rot * Math.PI) / 180);
        ctx.filter = computeCssFilter(photo.settings);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        ctx.restore();

        // Apply Color Grading Midtones if set
        const gradingMid = photo.settings.gradingMidtones;
        if (gradingMid && (Math.abs(gradingMid.x) > 0.05 || Math.abs(gradingMid.y) > 0.05)) {
          const angle = Math.round((Math.atan2(gradingMid.y, gradingMid.x) * 180) / Math.PI + 90);
          const mag = Math.min(1, Math.hypot(gradingMid.x, gradingMid.y));
          ctx.save();
          ctx.globalCompositeOperation = 'color';
          ctx.fillStyle = `hsla(${angle}, 75%, 50%, ${(mag * 0.28).toFixed(2)})`;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.restore();
        }

        // Apply vignette if set
        const vig = photo.settings.vignette;
        if (vig !== 0) {
          const maxR = Math.hypot(canvas.width, canvas.height) / 2;
          const innerPct = Math.max(
            0.15,
            Math.min(0.7, 0.42 + (photo.settings.vignetteMidpoint - 50) * 0.0025)
          );
          const grad = ctx.createRadialGradient(
            canvas.width / 2,
            canvas.height / 2,
            maxR * innerPct,
            canvas.width / 2,
            canvas.height / 2,
            maxR
          );
          if (vig < 0) {
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.88, Math.abs(vig) / 105)})`);
          } else {
            grad.addColorStop(0, 'rgba(255,255,255,0)');
            grad.addColorStop(1, `rgba(255,255,255,${Math.min(0.6, vig / 140)})`);
          }
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        // Apply subtle film grain if set
        const grainAmount = photo.settings.grain;
        if (grainAmount > 0) {
          const grainCanvas = document.createElement('canvas');
          const tileSize = 128;
          grainCanvas.width = tileSize;
          grainCanvas.height = tileSize;
          const gCtx = grainCanvas.getContext('2d');
          if (gCtx) {
            const imgData = gCtx.createImageData(tileSize, tileSize);
            const data = imgData.data;
            const alpha = Math.round((grainAmount / 100) * 55);
            for (let i = 0; i < data.length; i += 4) {
              const v = Math.random() * 255;
              data[i] = v;
              data[i + 1] = v;
              data[i + 2] = v;
              data[i + 3] = alpha;
            }
            gCtx.putImageData(imgData, 0, 0);
            const pattern = ctx.createPattern(grainCanvas, 'repeat');
            if (pattern) {
              ctx.save();
              ctx.globalCompositeOperation = 'overlay';
              ctx.fillStyle = pattern;
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.restore();
            }
          }
        }

        const safeName = (fileName.trim() || photo.title || 'export').replace(/[\\/:*?"<>|]/g, '_');
        const qualityArg = format === 'image/png' ? undefined : quality / 100;

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              setStatus('error');
              setErrorMsg('Failed to encode exported image.');
              return;
            }
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `${safeName}.${selectedFmt.ext}`;
            link.href = url;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(url), 1000);

            setStatus('done');
            setTimeout(() => {
              setStatus('idle');
            }, 2000);
          },
          format,
          qualityArg
        );
      } catch {
        setStatus('error');
        setErrorMsg('Unable to export image due to browser cross-origin restrictions.');
      }
    };
    img.onerror = () => {
      setStatus('error');
      setErrorMsg('Failed to load image for export.');
    };
    img.src = photo.src;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#0d0d0d] border border-[#990000] shadow-[0_0_32px_rgba(230,0,0,0.22)] rounded-[3px] overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="h-9 px-3.5 bg-[#141414] border-b border-[#260000] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#e60000]" />
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-white">
              Export 1 Photo — {photo.filename}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-[#ff0000] cursor-pointer p-0.5"
            aria-label="Close Export Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preview Strip */}
        <div className="p-4 space-y-4">
          <div className="h-36 bg-black border border-[#260000] flex items-center justify-center overflow-hidden">
            <img
              src={photo.src}
              alt={photo.title}
              className="max-w-full max-h-full object-contain"
              style={{
                filter: computeCssFilter(photo.settings),
                transform: `rotate(${photo.settings.rotation}deg)`,
              }}
            />
          </div>

          {/* File Name */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-white/80">
              File Name
            </label>
            <div className="flex items-center bg-black border border-[#260000] focus-within:border-[#e60000] rounded-[2px] px-2.5 h-8">
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="flex-1 bg-transparent text-[12px] text-white outline-none"
                placeholder="Enter file name"
              />
              <span className="text-[11px] font-mono text-[#a3a3a3]">
                .{selectedFmt.ext}
              </span>
            </div>
          </div>

          {/* Format */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-white/80">
              Image Format
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {FORMAT_OPTIONS.map((opt) => {
                const active = format === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFormat(opt.value)}
                    className={`h-7 text-[11px] font-semibold rounded-[2px] border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#990000] border-[#ff0000] text-white'
                        : 'bg-[#141414] border-[#260000] text-white/75 hover:text-white hover:border-[#990000]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quality Slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
              <span className="text-white/80">Quality</span>
              <span className="font-mono text-[#ff0000]">
                {format === 'image/png' ? 'Lossless' : `${quality}%`}
              </span>
            </div>
            <div className="relative flex items-center h-4">
              <div
                className="absolute left-0 right-0 h-[2px] rounded-[1px] pointer-events-none"
                style={{
                  background: `linear-gradient(to right, #e60000 0%, #e60000 ${quality}%, #262626 ${quality}%, #262626 100%)`,
                }}
              />
              <input
                type="range"
                min={1}
                max={100}
                disabled={format === 'image/png'}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="lr-slider relative z-10 disabled:opacity-40"
              />
            </div>
          </div>

          {status === 'error' && (
            <div className="flex items-center gap-2 text-[11px] text-[#ff4d4d] bg-[#260000] border border-[#990000] px-2.5 py-1.5 rounded-[2px]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="h-11 px-4 bg-[#141414] border-t border-[#260000] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-7 bg-[#0d0d0d] hover:bg-[#1f0505] border border-[#260000] rounded-[2px] text-[11px] text-white/80 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={status === 'exporting'}
            className="px-4 h-7 bg-[#990000] hover:bg-[#e60000] border border-[#ff0000] rounded-[2px] text-[11px] font-semibold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {status === 'done' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>{status === 'exporting' ? 'Rendering...' : 'Export Photo'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
