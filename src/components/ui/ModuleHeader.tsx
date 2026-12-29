import React from 'react';
import { BookOpen, Eye, PenTool } from 'lucide-react';
import type { LearningMode } from '../../types/math';
import { cn } from '../../utils/cn';

interface ModuleHeaderProps {
  title: string;
  subtitle: string;
  badge?: string;
  mode?: LearningMode;
  onModeChange?: (mode: LearningMode) => void;
  rightSlot?: React.ReactNode;
}

const MODES: { id: LearningMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'learn', label: 'LEARN', icon: BookOpen },
  { id: 'visualize', label: 'VISUALIZE', icon: Eye },
  { id: 'practice', label: 'PRACTICE', icon: PenTool },
];

export const ModuleHeader: React.FC<ModuleHeaderProps> = ({
  title,
  subtitle,
  badge,
  mode,
  onModeChange,
  rightSlot,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-5">
      <div>
        {badge && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-300/90 mb-1.5">
            {badge}
          </span>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {title}
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {rightSlot}
        {mode && onModeChange && (
          <div className="inline-flex items-center p-1 rounded-xl bg-space-900/90 border border-slate-700/50">
            {MODES.map(({ id, label, icon: Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  id={`mode-tab-${id}`}
                  type="button"
                  onClick={() => onModeChange(id)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all',
                    active
                      ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-space-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
