import React, { useState } from 'react';
import { Download, Trash2, ShieldCheck } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { ControlSlider } from '../components/ui/ControlSlider';
import { useApp } from '../context/AppContext';
import { GRADE_BANDS } from '../components/layout/TopBar';
import { CREATOR_CREDIT, WHATSAPP_NUMBER } from '../utils/cn';
import type { GradeBandId } from '../types/math';

export const SettingsModule: React.FC = () => {
  const state = useApp();
  const { settings, updateSettings, selectedGrade, setSelectedGrade, resetAllProgress } = state;
  const [cleared, setCleared] = useState(false);

  const exportBackup = () => {
    const payload = {
      selectedGrade: state.selectedGrade,
      completedTopics: state.completedTopics,
      bookmarkedFormulas: state.bookmarkedFormulas,
      quizHistory: state.quizHistory,
      savedConstructions: state.savedConstructions,
      settings: state.settings,
      xp: state.xp,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mathverse3d-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <ModuleHeader
        badge="Preferences & Data"
        title="Settings"
        subtitle="Customize default grade level, mathematical units, precision, animations, and local data backup."
      />

      <GlassCard className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Default Grade Band</label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value as GradeBandId)}
              className="mv-input"
            >
              {GRADE_BANDS.map((g) => <option key={g.id} value={g.id} className="bg-space-900">{g.label} — {g.title}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Preferred Angle Unit</label>
            <div className="flex gap-2">
              {(['deg', 'rad'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => updateSettings({ angleUnit: u })}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border ${settings.angleUnit === u ? 'bg-cyan-500 text-space-950 border-cyan-400' : 'bg-space-950 text-slate-300 border-slate-700/40'}`}
                >
                  {u === 'deg' ? 'Degrees (°)' : 'Radians (rad)'}
                </button>
              ))}
            </div>
          </div>

          <ControlSlider label="Decimal Precision" value={settings.precision} min={1} max={6} step={1} onChange={(v) => updateSettings({ precision: v })} />
          <ControlSlider label="Default 3D Animation Speed" value={settings.animationSpeed} min={0.4} max={2.5} step={0.1} displayValue={`${settings.animationSpeed.toFixed(1)}×`} onChange={(v) => updateSettings({ animationSpeed: v })} />
        </div>

        <div className="pt-4 border-t border-slate-700/35 space-y-2.5 text-sm">
          <label className="flex items-center gap-2.5 text-slate-200 cursor-pointer">
            <input type="checkbox" checked={settings.showHintsByDefault} onChange={(e) => updateSettings({ showHintsByDefault: e.target.checked })} className="accent-cyan-400" />
            Show hints before solutions in AI Math Tutor
          </label>
          <label className="flex items-center gap-2.5 text-slate-200 cursor-pointer">
            <input type="checkbox" checked={settings.reducedMotion} onChange={(e) => updateSettings({ reducedMotion: e.target.checked })} className="accent-cyan-400" />
            Reduce motion & transitions (accessibility)
          </label>
        </div>
      </GlassCard>

      <GlassCard className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
          <ShieldCheck className="w-4 h-4" /> Local Storage & Backup
        </div>
        <p className="text-xs text-slate-400">
          No API keys or secrets are stored in frontend code. All progress stays privately inside your browser storage.
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={exportBackup} className="mv-btn-ghost text-xs"><Download className="w-4 h-4" /> Export Progress JSON</button>
          <button
            type="button"
            onClick={() => { resetAllProgress(); setCleared(true); setTimeout(() => setCleared(false), 2500); }}
            className="mv-btn-ghost text-xs border-rose-500/30 text-rose-300 hover:bg-rose-500/15"
          >
            <Trash2 className="w-4 h-4" /> {cleared ? 'Progress Cleared!' : 'Reset All Progress'}
          </button>
        </div>
      </GlassCard>

      <GlassCard className="text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>MATHVERSE 3D — <strong className="text-cyan-300">{CREATOR_CREDIT}</strong></span>
        <span>WhatsApp Help: <strong className="font-mono text-emerald-300">{WHATSAPP_NUMBER}</strong></span>
      </GlassCard>
    </div>
  );
};
