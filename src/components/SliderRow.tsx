import React, { useState } from 'react';

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  defaultValue?: number;
  trackGradient?: string;
  formatValue?: (val: number) => string;
  onChange: (val: number) => void;
  onCommit?: () => void;
}

export const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  defaultValue = 0,
  trackGradient,
  formatValue,
  onChange,
  onCommit,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const pct = ((value - min) / (max - min)) * 100;
  const zeroPct = ((defaultValue - min) / (max - min)) * 100;
  const isModified = Math.abs(value - defaultValue) > 0.001;

  const displayValue = formatValue
    ? formatValue(value)
    : value > 0
      ? `+${value}`
      : `${value}`;

  const defaultBg =
    min < 0
      ? `linear-gradient(to right, #262626 0%, #262626 ${Math.min(pct, zeroPct)}%, #e60000 ${Math.min(pct, zeroPct)}%, #e60000 ${Math.max(pct, zeroPct)}%, #262626 ${Math.max(pct, zeroPct)}%, #262626 100%)`
      : `linear-gradient(to right, #e60000 0%, #e60000 ${pct}%, #262626 ${pct}%, #262626 100%)`;

  const commitDraft = () => {
    const parsed = parseFloat(draft);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      onChange(clamped);
      onCommit?.();
    }
    setEditing(false);
  };

  return (
    <div className="flex items-center gap-2 h-[20px]">
      {/* Label on Left in White */}
      <button
        type="button"
        onDoubleClick={() => {
          onChange(defaultValue);
          onCommit?.();
        }}
        title="Double-click to reset"
        className="w-[68px] shrink-0 text-left text-[11px] text-white truncate cursor-pointer hover:text-[#ff0000] transition-colors"
      >
        {label}
      </button>

      {/* Thin Slider Track */}
      <div className="relative flex-1 flex items-center h-3.5">
        <div
          className="absolute left-0 right-0 h-[2px] rounded-[1px] pointer-events-none"
          style={{ background: trackGradient ?? defaultBg }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          onMouseUp={() => onCommit?.()}
          onTouchEnd={() => onCommit?.()}
          onKeyUp={() => onCommit?.()}
          onDoubleClick={() => {
            onChange(defaultValue);
            onCommit?.();
          }}
          title="Double-click to reset to 0"
          className="lr-slider relative z-10"
          aria-label={label}
        />
      </div>

      {/* Numerical Value on Right (editable or double-click reset) */}
      {editing ? (
        <input
          type="text"
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitDraft();
            if (e.key === 'Escape') setEditing(false);
          }}
          className="w-[38px] shrink-0 bg-black border border-[#e60000] text-white text-right font-mono text-[10px] px-1 rounded-[1px] outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setDraft(String(value));
            setEditing(true);
          }}
          onDoubleClick={() => {
            onChange(defaultValue);
            onCommit?.();
          }}
          title="Click to edit, double-click to reset"
          className={`w-[38px] shrink-0 text-right font-mono text-[10px] tabular-nums cursor-text ${
            isModified ? 'text-[#ff0000] font-semibold' : 'text-white/80'
          }`}
        >
          {displayValue}
        </button>
      )}
    </div>
  );
};
