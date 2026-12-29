import React from 'react';
import { cn } from '../../utils/cn';

interface ControlSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  displayValue?: string;
  className?: string;
}

export const ControlSlider: React.FC<ControlSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 0.1,
  unit = '',
  onChange,
  displayValue,
  className,
}) => {
  const formatted = displayValue ?? `${Number.isInteger(step) ? value : Number(value.toFixed(2))}${unit}`;
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-300 font-medium">{label}</span>
        <span className="font-mono text-cyan-300 bg-space-950/70 px-2 py-0.5 rounded-md border border-cyan-500/20">
          {formatted}
        </span>
      </div>
      <input
        type="range"
        className="mv-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
};
