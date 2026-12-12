import React from 'react';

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

  return (
    <div className="flex flex-col gap-0.5 py-0.5">
      <div className="flex items-center justify-between text-[11px]">
        <button
          type="button"
          onDoubleClick={() => {
            onChange(defaultValue);
            onCommit?.();
          }}
          title="Double-click to reset"
          className={`text-left cursor-pointer transition-colors ${
            isModified ? 'text-white font-medium' : 'text-[#a3a3a3] hover:text-white'
          }`}
        >
          {label}
        </button>
        <span
          className={`font-mono text-[10px] tabular-nums ${
            isModified ? 'text-[#e60000] font-semibold' : 'text-[#a3a3a3]'
          }`}
        >
          {displayValue}
        </span>
      </div>
      <div className="relative flex items-center h-3.5">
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
          onKeyUp={() => onCommit?.()}
          className="lr-slider relative z-10"
          aria-label={label}
        />
      </div>
    </div>
  );
};
